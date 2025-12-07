// /*To install and setup redis server using docker 
// docker run -d --name echoletter-redis -p 6379:6379 redis
// docker run -d --name echoletter-redis -p 6379:6379 redis:latest
// docker run -d --name letter-redis -p 6379:6379 redis:latest
// docker run -d -p 6379:6379 --name choco redis:7-alpine

// To open redis cmd-line-interface: docker exec -it echoletter-redis redis-cli 
// To stop Redis: docker stop echoletter-redis
// To stsrt it again: docker start echoletter-redis
// */

// import {Queue, Worker} from 'bullmq';
// import IORedis from 'ioredis'

// //Create a Queue
// const connection = new IORedis({host: 'localhost', port: 6379}, {maxRetriesPerRequest: null});
// const testQueue = new Queue('testQueue', {connection});

// //Add a job to the queue
// async function addJob(){
//     await testQueue.add('testJob', {message: "Hello, BullMQ"}, {delay: 2000})
//     console.log("job added to queue")
// }



// //Create a Worker to Process a Job
// const worker = new Worker('testQueue', async (job) => {
//     console.log(`Processing job: ${job.id} - ${job.data.message} `);
// }, {connection})

// worker.on("completed", (job) => console.log(`Job ${job.id} completed`))
// worker.on("failed", (job, err) => console.log(`❌ Job ${job.id} failed: ${err.message}`));


