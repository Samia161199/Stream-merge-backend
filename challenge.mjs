import net from 'net';
import fs from 'fs';

const CHALLENGE_PORT = 3031;
const clients = new Set();
const parts = new Map();

class Challenge {
    static parseAndProcessJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            const hash = data.data?.hash || data.data?.id || `${data.type}_${data.index}`;
            if (!hash) return;

            console.log(`Received ${data.type} with hash ${hash.substring(0, 8)}...`);
            
            Challenge.storeAndCheckCompletion(data.type, data.data, hash);
        } catch (err) {
            console.error('JSON parse error:', err.message);
        }
    }

    static storeAndCheckCompletion(type, data, hash) {
        const partial = parts.get(hash) || { shop: null, image: null, location: null };
        
        if (!parts.has(hash)) {
            console.log(` New partial object created for hash: ${hash.substring(0, 8)}...`);
        }
        
        partial[type] = data;
        parts.set(hash, partial);
        
        console.log(`  Stored ${type} for hash: ${hash.substring(0, 8)}...`);
        console.log(`   Current state: shop=${!!partial.shop}, image=${!!partial.image}, location=${!!partial.location}`);
        
        Challenge.checkForCompleteObject(hash, partial);
    }

    static checkForCompleteObject(hash, partial) {
        if (partial.shop && partial.image && partial.location) {
            const { shop, image, location } = partial;

            const complete = { shop, image, location, hash };
            Challenge.sendToClients(complete);
            parts.delete(hash);

            console.log(`🎉 All parts received for hash: ${hash.slice(0, 8)}...`);
            console.log(` Sent complete object to ${clients.size} clients`);
            
            if (shop.name) console.log(`   Shop: ${shop.name}`);
            if (image.original_filename) console.log(`   Image: ${image.original_filename}`);
            if (location.lat !== undefined) console.log(`   Location: ${location.lat}, ${location.long}`);
        }
    }

    static sendToClients(obj) {
        const msg = JSON.stringify(obj) + '\n';
        for (const client of clients) {
            try { client.write(msg); } catch { clients.delete(client); }
        }
    }
}

// ===== TCP SERVER FOR CLIENTS =====
net.createServer((client) => {
    console.log('New client connected');
    clients.add(client);

    client.on('close', () => {
        clients.delete(client);
        console.log('Client disconnected');
    });

    client.on('error', () => clients.delete(client));
}).listen(CHALLENGE_PORT, () => {
    console.log(`Challenge server listening on port ${CHALLENGE_PORT}`);
});

// ===== SIMULATE STREAM FROM data.json =====
function simulateStreamFromFile() {
    console.log('Reading data.json and simulating JSON stream...');
    let entries;
    try {
        const raw = fs.readFileSync('data.json', 'utf8');
        entries = JSON.parse(raw);
    } catch (err) {
        console.error('Error reading/parsing data.json:', err.message);
        return;
    }

    let i = 0;
    const interval = setInterval(() => {
        if (i >= entries.length) {
            clearInterval(interval);
            console.log(' Finished streaming file data.');
            return;
        }
        const entry = entries[i++];
        
        console.log(`Processing entry ${i}/${entries.length}: ${entry.type} index ${entry.index}`);
        
        Challenge.parseAndProcessJSON(JSON.stringify(entry));
    }, 100);
}

// ===== START SIMULATION =====
simulateStreamFromFile();