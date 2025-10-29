# Backend- Stream Merge Simulator

## Description
This project is a **Node.js backend challenge solution** for Fringecore, designed to simulate and process streaming JSON data.  
It reads entries from a `data.json` file, processes different types of data (`shop`, `image`, `location`), and sends **complete objects** to connected TCP clients once all parts are received.  

---

## Features
- TCP server listens on port `3031` for client connections
- Parses and validates JSON data from a stream
- Aggregates partial data (`shop`, `image`, `location`) by unique hash
- Sends complete objects to all connected clients
- Logs all processing steps for debugging and monitoring
