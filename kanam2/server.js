const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// In-memory storage (for demo purposes)
let pickups = [];
let pickupIdCounter = 1000;

// Waste categorization database
const wasteDatabase = {
    'plastic bottle': { category: 'Dry Waste', details: 'Plastic is recyclable', tips: 'Rinse • Remove cap • Crush • Recycle' },
    'cardboard': { category: 'Dry Waste', details: 'Paper products are recyclable', tips: 'Flatten • Remove tape • Keep dry' },
    'paper': { category: 'Dry Waste', details: 'Clean paper is recyclable', tips: 'Remove staples • Keep dry • Bundle' },
    'can': { category: 'Dry Waste', details: 'Metal cans are recyclable', tips: 'Rinse • Remove labels • Crush' },
    'glass bottle': { category: 'Dry Waste', details: 'Glass is 100% recyclable', tips: 'Rinse • Remove caps • Separate by color' },
    'vegetable': { category: 'Wet Waste', details: 'Organic matter for composting', tips: 'Drain water • Use biodegradable bags' },
    'fruit': { category: 'Wet Waste', details: 'Organic waste', tips: 'Remove stickers • Drain liquids • Compost' },
    'food': { category: 'Wet Waste', details: 'Food scraps are organic', tips: 'Drain liquid • Use compostable bags' },
    'phone': { category: 'E-Waste', details: 'Electronic devices need special recycling', tips: 'Remove battery • Delete data • Keep accessories' },
    'laptop': { category: 'E-Waste', details: 'Computers require special recycling', tips: 'Backup data • Remove battery • Keep parts together' },
    'charger': { category: 'E-Waste', details: 'Electronic accessories', tips: 'Wrap cables • Keep with device' },
    'battery': { category: 'Hazardous', details: 'Contains toxic chemicals', tips: 'Tape terminals • Keep dry • Store safely' },
    'paint': { category: 'Hazardous', details: 'Contains harmful chemicals', tips: 'Keep in container • Seal tightly • Label clearly' }
};

// API: Categorize waste item
app.post('/api/waste/categorize', (req, res) => {
    const { item } = req.body;
    
    if (!item) {
        return res.json({ success: false, error: 'Item name is required' });
    }
    
    const itemLower = item.toLowerCase();
    let result = null;
    
    // Search in database
    for (const [key, value] of Object.entries(wasteDatabase)) {
        if (itemLower.includes(key) || key.includes(itemLower)) {
            result = value;
            break;
        }
    }
    
    // Default fallback
    if (!result) {
        result = {
            category: 'Dry Waste',
            details: 'Based on common characteristics, this likely belongs to dry waste',
            packingTips: 'Clean and dry the item • Check for recycling symbols • Keep separate from wet waste'
        };
    } else {
        result.packingTips = result.tips;
    }
    
    res.json({
        success: true,
        item: item,
        category: result.category,
        details: result.details,
        packingTips: result.packingTips
    });
});

// API: Schedule pickup
app.post('/api/pickup/schedule', (req, res) => {
    const { wasteType, date } = req.body;
    
    if (!wasteType || !date) {
        return res.json({ success: false, error: 'Waste type and date are required' });
    }
    
    const pickupId = `PU${pickupIdCounter++}`;
    const pickup = {
        id: pickupId,
        wasteType,
        date,
        status: 'Requested',
        createdAt: new Date().toISOString()
    };
    
    pickups.push(pickup);
    
    res.json({
        success: true,
        message: 'Pickup request sent to authorized recycler',
        pickupId: pickupId,
        status: 'Requested',
        scheduledDate: date
    });
});

// API: Get all pickups (for partner dashboard)
app.get('/api/pickup/all', (req, res) => {
    res.json({
        success: true,
        pickups: pickups
    });
});

// API: Update pickup status
app.put('/api/pickup/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    const pickup = pickups.find(p => p.id === id);
    if (!pickup) {
        return res.json({ success: false, error: 'Pickup not found' });
    }
    
    pickup.status = status;
    res.json({
        success: true,
        message: 'Status updated',
        pickup
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Smart Recycling API running on http://localhost:${PORT}`);
});
