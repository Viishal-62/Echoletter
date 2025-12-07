import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis({
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null,
});

//create a Queue
export const newsletterQueue = new Queue('newsletter', {connection})
export const emailQueue = new Queue('emailQ', {connection})