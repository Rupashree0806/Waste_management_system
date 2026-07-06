
var currentUser = null;
var currentPartner = null;
var currentCategory = null;
var recycledItems = 0;
var totalWeight = 0;
var co2Saved = 0;
var quizScore = 0;
var currentQuestionIndex = 0;
var userPickups = [];

const partnerCredentials = {
    'partner1': { password: 'demo123', name: 'GreenCycle Recyclers' },
    'partner2': { password: 'demo123', name: 'EcoWaste Solutions' }
};


var quizQuestions = [
    {
        question: "Which bin should you use for banana peels?",
        options: ["Wet Waste", "Dry Waste", "E-Waste", "Hazardous"],
        correct: 0
    },
    {
        question: "What should you do before recycling plastic bottles?",
        options: ["Leave them as is", "Rinse and remove caps", "Crush with cap on", "Throw in any bin"],
        correct: 1
    },
    {
        question: "Where do old mobile phones belong?",
        options: ["Wet Waste", "Dry Waste", "E-Waste", "Regular trash"],
        correct: 2
    },
    {
        question: "Which item is hazardous waste?",
        options: ["Newspaper", "Apple core", "Used batteries", "Glass bottle"],
        correct: 2
    },
    {
        question: "What can wet waste be converted into?",
        options: ["Plastic", "Compost", "Metal", "Glass"],
        correct: 1
    }
];

const categories = {
    wet: {
        title: '💧 Wet Waste',
        desc: 'Organic and food waste',
        items: ['Vegetable scraps', 'Fruit peels', 'Food leftovers', 'Garden leaves', 'Tea bags', 'Egg shells', 'Coffee grounds', 'Flowers'],
        notMix: 'Do not mix with dry recyclables, e-waste, or hazardous materials',
        video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    dry: {
        title: '📦 Dry Waste',
        desc: 'Recyclable materials',
        items: ['Plastic bottles', 'Paper', 'Cardboard', 'Aluminum cans', 'Glass bottles', 'Newspaper', 'Magazines', 'Packaging materials'],
        notMix: 'Keep away from wet waste and food items',
        video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    ewaste: {
        title: '💻 E-Waste',
        desc: 'Electronic devices',
        items: ['Old phones', 'Laptop parts', 'Chargers', 'USB cables', 'Broken headphones', 'Old batteries', 'Computer accessories', 'Small appliances'],
        notMix: 'Never mix with regular waste - contains valuable and hazardous materials',
        video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    },
    hazardous: {
        title: '⚠️ Hazardous Waste',
        desc: 'Dangerous materials',
        items: ['Paint cans', 'Chemicals', 'Light bulbs', 'Batteries (single-use)', 'Pesticides', 'Oil containers', 'Cleaning products', 'Aerosol cans'],
        notMix: 'Must be kept separate from all other waste types',
        video: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    }
};


const wasteCategories = {
    'Dry Waste': {
        keywords: ['plastic', 'bottle', 'cardboard', 'paper', 'can', 'glass', 'newspaper', 'magazine', 'aluminum', 'metal', 'tin', 'wrapper', 'bag', 'container', 'box', 'carton'],
        details: 'Recyclable materials that can be processed and reused',
        tips: 'Clean and dry items • Remove labels • Flatten boxes • Keep separate from wet waste'
    },
    'Wet Waste': {
        keywords: ['vegetable', 'fruit', 'food', 'peel', 'banana', 'apple', 'orange', 'egg', 'tea', 'coffee', 'leaves', 'grass', 'organic', 'kitchen', 'garden', 'compost'],
        details: 'Organic biodegradable waste suitable for composting',
        tips: 'Drain excess liquid • Use biodegradable bags • Keep sealed • Dispose within 24-48 hours'
    },
    'E-Waste': {
        keywords: ['phone', 'mobile', 'laptop', 'computer', 'charger', 'headphones', 'cable', 'keyboard', 'mouse', 'monitor', 'tv', 'remote', 'electronic', 'device', 'gadget', 'wire'],
        details: 'Electronic devices containing valuable and hazardous materials',
        tips: 'Delete personal data • Remove batteries • Keep parts together • Take to e-waste center'
    },
    'Hazardous': {
        keywords: ['battery', 'paint', 'bulb', 'tube', 'chemical', 'pesticide', 'oil', 'bleach', 'cleaner', 'aerosol', 'medicine', 'thermometer', 'toxic', 'dangerous'],
        details: 'Dangerous materials requiring special handling and disposal',
        tips: 'Keep in original container • Label clearly • Never mix • Take to hazardous waste facility'
    }
};


function categorizeWaste(input) {
    input = input.toLowerCase();
    for (const [category, data] of Object.entries(wasteCategories)) {
        if (data.keywords.some(keyword => input.includes(keyword) || keyword.includes(input))) {
            return { category, details: data.details, tips: data.tips, matched: true };
        }
    }
   
    return { 
        category: 'Unknown Item', 
        details: 'We could not identify this item in our database. It might be recyclable, but please verify with your local recycling center for proper disposal instructions.', 
        tips: 'Contact local recycling center • Check item packaging for recycling symbols • Ask recycling experts • If unsure, keep separate until confirmed',
        matched: false
    };
}


function goToScreen(screenName) {
    if (screenName === 'partner' && !currentPartner) {
        alert('Please login first');
        goToScreen('partner-login');
        return;
    }
    
    document.querySelectorAll('.screen').forEach(function(s) {
        s.classList.remove('active');
    });
    document.getElementById('screen-' + screenName).classList.add('active');
    
    if (screenName === 'impact') updateImpactStats();
    if (screenName === 'quiz') startQuiz();
    if (screenName === 'partner') loadPartnerDashboard();
}

function completeOnboarding() {
    var name = document.getElementById('userName').value.trim();
    var email = document.getElementById('userEmail').value.trim();
    
    if (!name || !email) {
        alert('Please enter both name and email');
        return;
    }
    
    currentUser = { name: name, email: email };
    updateGreeting(name);
    
    
    recycledItems = 2;
    totalWeight = 3.5;
    co2Saved = 7.2;
    
    var recycledCountElement = document.getElementById('recycledCount');
    if (recycledCountElement) {
        recycledCountElement.textContent = recycledItems;
    }
    
    goToScreen('dashboard');
}

function setGuestMode() {
    currentUser = { name: 'Guest', email: null };
    updateGreeting('Guest');
    
    
    recycledItems = 2;
    totalWeight = 3.5;
    co2Saved = 7.2;
    
    var recycledCountElement = document.getElementById('recycledCount');
    if (recycledCountElement) {
        recycledCountElement.textContent = recycledItems;
    }
    
    goToScreen('dashboard');
}

function updateGreeting(name) {
    document.getElementById('userGreeting').textContent = `Welcome, ${name}!`;
}

function showCategory(category) {
    currentCategory = category;
    const data = categories[category];
    
    document.getElementById('categoryTitle').textContent = data.title;
    document.getElementById('categoryDesc').textContent = data.desc;
    
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = data.items.map(item => 
        `<div class="item-tag">✓ ${item}</div>`
    ).join('');
    
    document.getElementById('categoryContent').style.display = 'block';
    

    document.getElementById('categoryContent').scrollIntoView({ behavior: 'smooth' });
}


function showLearning(category) {
    const learningData = {
        wet: {
            title: '💧 Wet Waste - Organic & Food Waste',
            content: `
                <div class="learning-point">
                    <h4>🌱 What is Wet Waste?</h4>
                    <p>Wet waste consists of organic and biodegradable materials that decompose naturally. This includes all food scraps, vegetable peels, fruit waste, and garden waste.</p>
                </div>
                <div class="learning-point">
                    <h4>⚙️ How to Handle:</h4>
                    <p>• Separate wet waste immediately after use<br>• Use biodegradable bags for collection<br>• Drain excess liquids before disposal<br>• Keep covered to prevent odor and pests</p>
                </div>
                <div class="learning-point">
                    <h4>♻️ Benefits of Composting:</h4>
                    <p>Wet waste can be converted into nutrient-rich compost for plants. This reduces landfill burden and creates valuable fertilizer naturally.</p>
                </div>
                <div class="learning-point">
                    <h4>⚠️ Important Tips:</h4>
                    <p>• Never mix with dry recyclables<br>• Dispose within 24-48 hours<br>• Remove stickers from fruits<br>• Crush eggshells for faster decomposition</p>
                </div>
            `
        },
        dry: {
            title: '📦 Dry Waste - Recyclable Materials',
            content: `
                <div class="learning-point">
                    <h4>🔄 What is Dry Waste?</h4>
                    <p>Dry waste includes all recyclable materials like plastics, paper, cardboard, glass, and metals. These materials can be processed and reused to create new products.</p>
                </div>
                <div class="learning-point">
                    <h4>🧹 Preparation Steps:</h4>
                    <p>• Clean and rinse all items thoroughly<br>• Remove labels and caps from bottles<br>• Flatten cardboard boxes to save space<br>• Keep items dry to prevent contamination</p>
                </div>
                <div class="learning-point">
                    <h4>🌍 Environmental Impact:</h4>
                    <p>Recycling one ton of paper saves 17 trees, 7,000 gallons of water, and enough energy to power an average home for 6 months!</p>
                </div>
                <div class="learning-point">
                    <h4>✅ Best Practices:</h4>
                    <p>• Separate different materials (plastic, paper, glass)<br>• Check for recycling symbols<br>• Bundle newspapers and magazines<br>• Crush cans to save storage space</p>
                </div>
            `
        },
        ewaste: {
            title: '💻 E-Waste - Electronic Devices',
            content: `
                <div class="learning-point">
                    <h4>⚡ What is E-Waste?</h4>
                    <p>E-waste refers to discarded electronic devices and equipment. These contain valuable materials like gold, silver, and copper, but also hazardous substances that require special handling.</p>
                </div>
                <div class="learning-point">
                    <h4>🔒 Before Disposal:</h4>
                    <p>• Backup all important data<br>• Perform factory reset on devices<br>• Remove SIM cards and memory cards<br>• Delete all personal information</p>
                </div>
                <div class="learning-point">
                    <h4>♻️ Why Recycle E-Waste?</h4>
                    <p>E-waste contains precious metals worth billions. Proper recycling recovers these materials and prevents toxic substances from polluting soil and water.</p>
                </div>
                <div class="learning-point">
                    <h4>🎯 Important Guidelines:</h4>
                    <p>• Never throw in regular trash<br>• Take to certified e-waste recyclers<br>• Keep batteries separate<br>• Donate working devices to extend their life</p>
                </div>
            `
        },
        hazardous: {
            title: '⚠️ Hazardous Waste - Dangerous Materials',
            content: `
                <div class="learning-point">
                    <h4>☠️ What is Hazardous Waste?</h4>
                    <p>Hazardous waste includes materials that are toxic, flammable, corrosive, or reactive. These pose serious risks to human health and the environment if not handled properly.</p>
                </div>
                <div class="learning-point">
                    <h4>🛡️ Safety Precautions:</h4>
                    <p>• Always keep in original containers<br>• Label clearly with contents<br>• Store in cool, dry, ventilated areas<br>• Keep away from children and pets</p>
                </div>
                <div class="learning-point">
                    <h4>🚫 Never Do This:</h4>
                    <p>• Don't pour chemicals down drains<br>• Don't mix different chemicals<br>• Don't throw in regular trash<br>• Don't burn or bury hazardous waste</p>
                </div>
                <div class="learning-point">
                    <h4>✅ Proper Disposal:</h4>
                    <p>• Contact local hazardous waste facility<br>• Participate in community collection events<br>• Return to retailers (batteries, paint)<br>• Follow all safety instructions on labels</p>
                </div>
            `
        }
    };
    
    const data = learningData[category];
    document.getElementById('learningTitle').textContent = data.title;
    document.getElementById('learningText').innerHTML = data.content;
    document.getElementById('learningContent').style.display = 'block';
    document.getElementById('learningContent').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeLearning() {
    document.getElementById('learningContent').style.display = 'none';
}

// Identify Waste
function identifyWaste() {
    const input = document.getElementById('wasteInput').value.toLowerCase().trim();
    
    if (!input) {
        alert('Please enter a waste item name');
        return;
    }
    
    // Use new categorization function
    const result = categorizeWaste(input);
    
    // Display result with different styling for unknown items
    const categoryIcon = result.matched ? '📌' : '⚠️';
    const categoryColor = result.matched ? '#27ae60' : '#e67e22';
    
    document.getElementById('resultCategory').textContent = `${categoryIcon} Category: ${result.category}`;
    document.getElementById('resultCategory').style.color = categoryColor;
    
    document.getElementById('resultDetails').innerHTML = `
        <p><strong>${result.matched ? 'Why this category:' : 'Note:'}</strong><br>${result.details}</p>
        <p style="margin-top: 20px;"><strong>${result.matched ? 'Packing instructions:' : 'Recommendations:'}</strong></p>
        <ul style="margin-left: 20px; margin-top: 10px;">
            ${result.tips.split('•').filter(t => t.trim()).map(tip => `<li>${tip.trim()}</li>`).join('')}
        </ul>
        ${!result.matched ? '<p style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 10px; color: #856404;"><strong>⚠️ Tip:</strong> Try searching for similar items like "plastic", "food", "phone", or "battery"</p>' : ''}
    `;
    
    document.getElementById('resultBox').classList.add('show');
    document.getElementById('resultBox').scrollIntoView({ behavior: 'smooth' });
}

// Schedule Pickup
function submitPickup() {
    var checkboxes = document.querySelectorAll('input[name="wasteType"]:checked');
    var date = document.getElementById('pickupDate').value;
    
    if (checkboxes.length === 0) {
        alert('Please select at least one waste category');
        return;
    }
    
    if (!date) {
        alert('Please select a pickup date');
        return;
    }
    
    // Validate date is not in the past
    var selectedDate = new Date(date);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
        alert('Please select a future date');
        return;
    }
    
    var selectedTypes = [];
    for (var i = 0; i < checkboxes.length; i++) {
        selectedTypes.push(checkboxes[i].value);
    }
    
    var totalEstimatedWeight = 0;
    var totalEstimatedCO2 = 0;
    var pickupDetails = [];
    
    // Process each selected waste type
    for (var j = 0; j < selectedTypes.length; j++) {
        var wasteType = selectedTypes[j];
        var estimatedWeight = 0;
        var estimatedCO2 = 0;
        
        switch(wasteType) {
            case 'Wet Waste':
                estimatedWeight = Math.random() * 2 + 1;
                estimatedCO2 = estimatedWeight * 0.5;
                break;
            case 'Dry Waste':
                estimatedWeight = Math.random() * 1.5 + 0.5;
                estimatedCO2 = estimatedWeight * 2;
                break;
            case 'E-Waste':
                estimatedWeight = Math.random() * 3 + 1;
                estimatedCO2 = estimatedWeight * 3;
                break;
            case 'Hazardous':
                estimatedWeight = Math.random() * 1 + 0.5;
                estimatedCO2 = estimatedWeight * 4;
                break;
        }
        
        totalEstimatedWeight += estimatedWeight;
        totalEstimatedCO2 += estimatedCO2;
        
        // Generate pickup ID for each type
        var pickupId = 'PU' + Date.now().toString().slice(-8) + '-' + j;
        
        userPickups.push({
            id: pickupId,
            wasteType: wasteType,
            date: date,
            weight: estimatedWeight,
            co2: estimatedCO2,
            timestamp: new Date().toISOString(),
            userName: currentUser ? currentUser.name : 'Guest'
        });
        
        pickupDetails.push(wasteType + ': ' + estimatedWeight.toFixed(1) + ' kg');
    }
    
    // Update stats
    recycledItems += selectedTypes.length;
    totalWeight += totalEstimatedWeight;
    co2Saved += totalEstimatedCO2;
    
    // Update dashboard counter
    var recycledCountElement = document.getElementById('recycledCount');
    if (recycledCountElement) {
        recycledCountElement.textContent = recycledItems;
    }
    
    setTimeout(function() {
        var message = 'Pickup request submitted successfully!\n\n';
        message += 'Categories: ' + selectedTypes.join(', ') + '\n';
        message += 'Date: ' + new Date(date).toLocaleDateString() + '\n';
        message += 'Total Weight: ' + totalEstimatedWeight.toFixed(1) + ' kg\n';
        message += 'Total CO2 Saved: ' + totalEstimatedCO2.toFixed(1) + ' kg\n';
        message += 'Status: Requested\n\n';
        message += 'Details:\n' + pickupDetails.join('\n');
        
        alert(message);
        
        // Clear form
        document.getElementById('pickupDate').value = '';
        var allCheckboxes = document.querySelectorAll('input[name="wasteType"]');
        for (var k = 0; k < allCheckboxes.length; k++) {
            allCheckboxes[k].checked = false;
        }
        updatePackingTips();
        
        // Go to impact screen
        goToScreen('impact');
    }, 500);
}

// Impact Dashboard
function updateImpactStats() {
    var totalItemsElement = document.getElementById('totalItems');
    var totalWeightElement = document.getElementById('totalWeight');
    var co2SavedElement = document.getElementById('co2Saved');
    
    if (totalItemsElement) totalItemsElement.textContent = recycledItems;
    if (totalWeightElement) totalWeightElement.textContent = totalWeight.toFixed(1);
    if (co2SavedElement) co2SavedElement.textContent = co2Saved.toFixed(1);
    
    // Update progress bar
    var monthlyGoal = 30;
    var progress = Math.min((recycledItems / monthlyGoal) * 100, 100);
    var progressFill = document.querySelector('.progress-fill');
    var progressText = document.querySelector('.progress-section p');
    
    if (progressFill) {
        progressFill.style.width = progress + '%';
    }
    
    if (progressText) {
        progressText.textContent = Math.round(progress) + '% towards your monthly goal of ' + monthlyGoal + ' items';
    }
    
    // Update motivation message
    var trees = Math.floor(co2Saved / 5);
    var motivationText = document.querySelector('.motivation-message p');
    
    if (motivationText) {
        if (recycledItems === 0) {
            motivationText.textContent = 'Start your recycling journey today! Every item you recycle makes a difference for our planet.';
        } else if (recycledItems === 1) {
            motivationText.textContent = 'Great start! You have recycled your first item and saved ' + co2Saved.toFixed(1) + ' kg of CO2. Keep going!';
        } else {
            motivationText.textContent = 'Excellent work! You have prevented ' + co2Saved.toFixed(1) + ' kg of CO2 from entering the atmosphere. That is equivalent to planting ' + trees + ' tree' + (trees !== 1 ? 's' : '') + '!';
        }
    }
}

// Set minimum date for pickup to today
window.addEventListener('DOMContentLoaded', () => {
    const dateInput = document.getElementById('pickupDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
});

// Update packing tips based on waste type selection
document.addEventListener('DOMContentLoaded', () => {
    const wasteTypeSelect = document.getElementById('wasteTypeSelect');
    if (wasteTypeSelect) {
        wasteTypeSelect.addEventListener('change', function() {
            const packingTipsMap = {
                'Wet Waste': [
                    'Use biodegradable bags',
                    'Drain excess liquid',
                    'Keep covered to avoid odor',
                    'Dispose within 24-48 hours'
                ],
                'Dry Waste': [
                    'Clean and dry all items',
                    'Remove labels if possible',
                    'Flatten boxes and containers',
                    'Separate different materials'
                ],
                'E-Waste': [
                    'Remove batteries if possible',
                    'Delete personal data from devices',
                    'Keep all parts together',
                    'Use original packaging if available'
                ],
                'Hazardous': [
                    'Keep in original containers',
                    'Label clearly',
                    'Seal tightly to prevent leaks',
                    'Store in cool, dry place until pickup'
                ]
            };
            
            const tips = packingTipsMap[this.value];
            const tipsHtml = tips.map(tip => `<li>${tip}</li>`).join('');
            document.querySelector('.packing-tips ul').innerHTML = tipsHtml;
        });
    }
});


/**
 * Initialize quiz session
 * Resets score and question index, displays quiz container
 */
function startQuiz() {
    quizScore = 0;
    currentQuestionIndex = 0;
    
    var quizContainer = document.getElementById('quizContainer');
    var quizResult = document.getElementById('quizResult');
    
    if (quizContainer) quizContainer.style.display = 'block';
    if (quizResult) quizResult.style.display = 'none';
    
    loadQuestion();
}

/**
 * Load current question and options
 * Handles question progression and result display
 */
function loadQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        showResults();
        return;
    }
    
    var question = quizQuestions[currentQuestionIndex];
    var questionText = document.getElementById('questionText');
    var quizQuestion = document.getElementById('quizQuestion');
    var quizScoreElement = document.getElementById('quizScore');
    
    if (questionText) {
        questionText.textContent = question.question;
    }
    
    if (quizQuestion) {
        quizQuestion.textContent = 'Question ' + (currentQuestionIndex + 1) + '/' + quizQuestions.length;
    }
    
    if (quizScoreElement) {
        quizScoreElement.textContent = 'Score: ' + quizScore;
    }
    
    var optionsContainer = document.getElementById('optionsContainer');
    if (optionsContainer) {
        optionsContainer.innerHTML = '';
        
        for (var i = 0; i < question.options.length; i++) {
            var btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = question.options[i];
            btn.setAttribute('data-index', i);
            btn.onclick = function() {
                selectAnswer(parseInt(this.getAttribute('data-index')));
            };
            optionsContainer.appendChild(btn);
        }
    }
}

/**
 * Handle answer selection
 * Provides visual feedback and updates score
 */
function selectAnswer(selectedIndex) {
    var question = quizQuestions[currentQuestionIndex];
    var options = document.querySelectorAll('.option-btn');
    
    for (var i = 0; i < options.length; i++) {
        options[i].disabled = true;
        
        if (i === question.correct) {
            options[i].classList.add('correct');
        } else if (i === selectedIndex && i !== question.correct) {
            options[i].classList.add('wrong');
        }
    }
    
    if (selectedIndex === question.correct) {
        quizScore++;
    }
    
    setTimeout(function() {
        currentQuestionIndex++;
        loadQuestion();
    }, 1500);
}

/**
 * Display quiz results with badge and statistics
 * Calculates accuracy and assigns appropriate badge
 */
function showResults() {
    var quizContainer = document.getElementById('quizContainer');
    var quizResult = document.getElementById('quizResult');
    
    if (quizContainer) quizContainer.style.display = 'none';
    if (quizResult) quizResult.style.display = 'block';
    
    var accuracy = Math.round((quizScore / quizQuestions.length) * 100);
    var finalScoreElement = document.getElementById('finalScore');
    var accuracyElement = document.getElementById('accuracy');
    
    if (finalScoreElement) finalScoreElement.textContent = quizScore;
    if (accuracyElement) accuracyElement.textContent = accuracy;
    
    var badge, title, message;
    
    if (quizScore === 5) {
        badge = 'Recycling Master';
        title = 'Perfect Score!';
        message = 'Excellent work! You have mastered recycling knowledge and earned the Recycling Master badge.';
    } else if (quizScore >= 4) {
        badge = 'Eco Champion';
        title = 'Excellent Work!';
        message = 'Great performance! Your recycling knowledge is impressive. You have earned the Eco Champion badge.';
    } else if (quizScore >= 3) {
        badge = 'Green Warrior';
        title = 'Good Job!';
        message = 'Well done! Continue learning about recycling practices. You have earned the Green Warrior badge.';
    } else {
        badge = 'Eco Learner';
        title = 'Keep Learning!';
        message = 'Good effort! Review the learning materials to improve your knowledge. You have earned the Eco Learner badge.';
    }
    
    var rewardBadge = document.getElementById('rewardBadge');
    var resultTitle = document.getElementById('resultTitle');
    var resultMessage = document.getElementById('resultMessage');
    
    if (rewardBadge) rewardBadge.textContent = badge;
    if (resultTitle) resultTitle.textContent = title;
    if (resultMessage) resultMessage.textContent = message;
}

/**
 * Restart quiz from beginning
 */
function restartQuiz() {
    startQuiz();
}



/**
 * Update packing tips based on selected waste categories
 */
function updatePackingTips() {
    var checkboxes = document.querySelectorAll('input[name="wasteType"]:checked');
    var tipsContainer = document.getElementById('packingTipsContent');
    
    if (!tipsContainer) return;
    
    if (checkboxes.length === 0) {
        tipsContainer.innerHTML = '<p>Select waste categories to see packing instructions</p>';
        return;
    }
    
    var packingTipsMap = {
        'Wet Waste': [
            'Use biodegradable bags',
            'Drain excess liquid',
            'Keep covered to avoid odor',
            'Dispose within 24-48 hours'
        ],
        'Dry Waste': [
            'Clean and dry all items',
            'Remove labels if possible',
            'Flatten boxes and containers',
            'Separate different materials'
        ],
        'E-Waste': [
            'Remove batteries if possible',
            'Delete personal data from devices',
            'Keep all parts together',
            'Use original packaging if available'
        ],
        'Hazardous': [
            'Keep in original containers',
            'Label clearly',
            'Seal tightly to prevent leaks',
            'Store in cool, dry place until pickup'
        ]
    };
    
    var html = '';
    
    for (var i = 0; i < checkboxes.length; i++) {
        var wasteType = checkboxes[i].value;
        var tips = packingTipsMap[wasteType];
        var icon = getWasteIcon(wasteType);
        
        html += '<div class="tips-category">';
        html += '<h5>' + icon + ' ' + wasteType + '</h5>';
        html += '<ul>';
        for (var j = 0; j < tips.length; j++) {
            html += '<li>' + tips[j] + '</li>';
        }
        html += '</ul>';
        html += '</div>';
    }
    
    tipsContainer.innerHTML = html;
}

function partnerLogin() {
    var username = document.getElementById('partnerUsername').value.trim();
    var password = document.getElementById('partnerPassword').value.trim();
    
    if (!username || !password) {
        alert('Please enter credentials');
        return;
    }
    
    if (partnerCredentials[username] && partnerCredentials[username].password === password) {
        currentPartner = partnerCredentials[username];
        goToScreen('partner');
    } else {
        alert('Invalid credentials');
    }
}

function partnerLogout() {
    if (confirm('Logout?')) {
        currentPartner = null;
        goToScreen('landing');
    }
}

function loadPartnerDashboard() {
    if (!currentPartner) return;
    
    document.getElementById('partnerWelcome').textContent = 'Welcome, ' + currentPartner.name;
    
    var container = document.getElementById('partnerRequestsContainer');
    var emptyMsg = document.getElementById('partnerEmptyMsg');
    
    if (userPickups.length === 0) {
        container.innerHTML = '';
        emptyMsg.style.display = 'block';
        return;
    }
    
    emptyMsg.style.display = 'none';
    var html = '';
    
    for (var i = userPickups.length - 1; i >= 0; i--) {
        var p = userPickups[i];
        var icon = getWasteIcon(p.wasteType);
        var date = new Date(p.date).toLocaleDateString();
        var time = new Date(p.timestamp).toLocaleString();
        
        html += '<div class="request-card">';
        html += '<div class="request-info">';
        html += '<div class="info-row"><span class="label">Time:</span><span class="value">' + time + '</span></div>';
        html += '<div class="info-row"><span class="label">User:</span><span class="value">' + p.userName + '</span></div>';
        html += '<div class="info-row"><span class="label">Type:</span><span class="value">' + icon + ' ' + p.wasteType + '</span></div>';
        html += '<div class="info-row"><span class="label">Date:</span><span class="value">' + date + '</span></div>';
        html += '<div class="info-row"><span class="label">Weight:</span><span class="value">' + p.weight.toFixed(1) + ' kg</span></div>';
        html += '<div class="info-row"><span class="label">ID:</span><span class="value">' + p.id + '</span></div>';
        html += '</div>';
        html += '<div class="request-status">';
        html += '<span class="status-badge status-requested">New</span>';
        html += '<button class="btn btn-primary btn-small" style="margin-top:10px" onclick="acceptRequest(\'' + p.id + '\')">Accept</button>';
        html += '</div>';
        html += '</div>';
    }
    
    container.innerHTML = html;
}

function acceptRequest(id) {
    if (confirm('Accept request ' + id + '?')) {
        alert('Request accepted by ' + currentPartner.name);
    }
}

function getWasteIcon(type) {
    var icons = {
        'Wet Waste': '<span class="icon-badge icon-wet">W</span>',
        'Dry Waste': '<span class="icon-badge icon-dry">D</span>',
        'E-Waste': '<span class="icon-badge icon-ewaste">E</span>',
        'Hazardous': '<span class="icon-badge icon-hazard">H</span>'
    };
    return icons[type] || '';
}
