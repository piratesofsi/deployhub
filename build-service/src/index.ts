import dotenv from "dotenv";
import { createClient } from "redis";
import { exec } from "node:child_process";
import { uploadDist } from "./r2.js";

function runCommand(command: string): Promise<string> {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(error);
        return;
      }

      if (stderr) {
        console.error(stderr);
      }

      resolve(stdout);
    });
  });
}

dotenv.config();

const subsciber = createClient();

subsciber.on("error", (e) => {
  console.error("error", e);
});

await subsciber.connect();

console.log("build service connected to redis ");

// means it's always online and checks for the new job to poll
while (true) {
  const result = await subsciber.brPop("buildQueue", 0);

  if (!result) {
    continue;
  }

  const job = JSON.parse(result.element);
  const tempPath = `/tmp/deployments/${job.id}`;
  
  try {
    console.log("id", job.id);
    console.log("repoUrl", job.repoUrl);

    // add the job started building life cycle
    await subsciber.hSet("status", job.id, "building");
    console.log(`deployment ${job.id} is building `);

    const command = `docker run -d --name ${job.id} deployhub-builder bash -c "git clone ${job.repoUrl} . && if [ -f package.json ]; then npm install && npm run build; else mkdir dist && find . -maxdepth 1 -mindepth 1 ! -name .git ! -name dist -exec cp -r {} dist/ \\;; fi"`;

    const containerId = (await runCommand(command)).trim();
    console.log("container started:", containerId);

    const exitCode = await runCommand(`docker wait ${containerId}`);

    const logs = await runCommand(`docker logs ${job.id}`);
    console.log(logs);

    console.log("container finished with exit code:", exitCode);

    if (exitCode.trim() !== "0") {
      throw new Error(`Build failed with exit code ${exitCode}`);
    }

   

    await runCommand(`mkdir -p ${tempPath}`);

    await runCommand(`docker cp ${containerId}:/app/dist ${tempPath}/dist`);

    console.log("dist copied to:", `${tempPath}/dist`);

    // upload the dist to r2
    await uploadDist(`${tempPath}/dist`, job.id);

    console.log("dist uploaded to R2");
    await subsciber.hSet("status", job.id, "deployed");
    console.log(`deployement  ${job.id} finished successfully`);

   
  } catch (error) {
    console.error(`deployment ${job.id} failed:`, error);

    await subsciber.hSet("status", job.id, "failed");
  }
  finally {
          // 7. Always attempt Docker cleanup
          try {
              await runCommand(`docker rm -f ${job.id}`);
              console.log("container removed");
          } catch (cleanupError) {
              console.error("Docker cleanup failed:", cleanupError);
          }
  
          // 8. Always attempt temporary file cleanup
          try {
              await runCommand(`rm -rf ${tempPath}`);
              console.log("temporary files removed");
          } catch (cleanupError) {
              console.error("Temporary file cleanup failed:", cleanupError);
          }
      }
}
