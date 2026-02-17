const http = require('http');

const sampleMedicines = [
    { name: "Paracetamol", price: 5, stock: 100, category: "Painkiller" },
    { name: "Amoxicillin", price: 15, stock: 50, category: "Antibiotic" },
    { name: "Ibuprofen", price: 8, stock: 80, category: "Painkiller" },
    { name: "Cetirizine", price: 4, stock: 120, category: "Allergy" },
    { name: "Aspirin", price: 6, stock: 90, category: "Blood Thinner" }
];

function seed() {
    console.log("🌱 Seeding database...");

    let completed = 0;

    sampleMedicines.forEach(med => {
        const options = {
            hostname: '127.0.0.1',
            port: 5000,
            path: '/add-medicine',
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        };

        const req = http.request(options, (res) => {
            if (res.statusCode === 201) {
                console.log(`✅ Added ${med.name}`);
            } else {
                console.log(`❌ Failed ${med.name}: ${res.statusCode}`);
            }
            completed++;
            if (completed === sampleMedicines.length) {
                console.log("✨ Seeding complete!");
            }
        });

        req.on('error', (e) => console.log(`Error adding ${med.name}:`, e.message));
        req.write(JSON.stringify(med));
        req.end();
    });
}

seed();
