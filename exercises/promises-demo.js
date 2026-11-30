const fs = require("node:fs");
const { performance } = require("node:perf_hooks");

const delay = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

async function time(label, operation) {
    const start = performance.now();
    await operation();
    console.log(`${label}: ${(performance.now() - start).toFixed(0)} ms`);
}

async function compareDelays() {
    await time("Sequential delays", async () => {
        await delay(500);
        await delay(700);
    });

    await time("Parallel delays", () => Promise.all([delay(500), delay(700)]));
}

async function comparePromiseCombinators() {
    const succeeds = delay(100).then(() => "first completed");
    const fails = delay(200).then(() => {
        throw new Error("second task failed");
    });

    try {
        await Promise.all([succeeds, fails]);
    } catch (error) {
        console.log("Promise.all rejected:", error.message);
    }

    const results = await Promise.allSettled([
        delay(100).then(() => "first completed"),
        delay(200).then(() => {
            throw new Error("second task failed");
        })
    ]);
    console.log("Promise.allSettled:", results);
}

function showIoCallbackOrdering() {
    fs.readFile(__filename, error => {
        if (error) {
            console.error("Could not read the exercise file:", error);
            return;
        }

        console.log("I/O callback start");
        setTimeout(() => console.log("setTimeout"), 0);
        Promise.resolve().then(() => console.log("Promise.then"));
        queueMicrotask(() => console.log("queueMicrotask"));
        process.nextTick(() => console.log("process.nextTick"));
        setImmediate(() => console.log("setImmediate"));
        console.log("I/O callback end");
    });
}

async function main() {
    await compareDelays();
    await comparePromiseCombinators();
    showIoCallbackOrdering();
}

main().catch(error => {
    console.error("Promise demo failed:", error);
    process.exitCode = 1;
});
