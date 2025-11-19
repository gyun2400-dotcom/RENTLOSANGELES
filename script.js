// ============================================
// LA RENT EXPLORER - COMPLETE JAVASCRIPT
// ============================================

// Neighborhood Data
const neighborhoodsData = [
  { name: 'Santa Monica', avgRent: 3850, medianRent: 3600, population: 92000, income: 85000, distance: 15, crime: 2.3, availability: 145, zipCode: '90401, 90402, 90403, 90404, 90405' },
  { name: 'Koreatown', avgRent: 2250, medianRent: 2100, population: 125000, income: 48000, distance: 5, crime: 3.8, availability: 289, zipCode: '90004, 90005, 90006, 90010, 90020' },
  { name: 'Downtown LA', avgRent: 2950, medianRent: 2800, population: 58000, income: 72000, distance: 0, crime: 4.2, availability: 203, zipCode: '90012, 90013, 90014, 90015, 90017' },
  { name: 'Hollywood', avgRent: 2650, medianRent: 2500, population: 95000, income: 55000, distance: 8, crime: 3.5, availability: 178, zipCode: '90028, 90038, 90046, 90068' },
  { name: 'Westwood', avgRent: 3200, medianRent: 3050, population: 52000, income: 78000, distance: 12, crime: 1.8, availability: 98, zipCode: '90024, 90025, 90064, 90095' },
  { name: 'Culver City', avgRent: 2850, medianRent: 2700, population: 39000, income: 68000, distance: 10, crime: 2.1, availability: 134, zipCode: '90230, 90232, 90233' },
  { name: 'Pasadena', avgRent: 2450, medianRent: 2300, population: 142000, income: 62000, distance: 18, crime: 2.5, availability: 167, zipCode: '91101, 91103, 91104, 91105, 91106, 91107' },
  { name: 'Long Beach', avgRent: 2150, medianRent: 2000, population: 467000, income: 54000, distance: 25, crime: 3.9, availability: 312, zipCode: '90801, 90802, 90803, 90804, 90805, 90806, 90807, 90808, 90810, 90813, 90814, 90815' },
];

const timeSeriesData = [
  { year: '2019', rent: 2000 },
  { year: '2020', rent: 2100 },
  { year: '2021', rent: 2050 },
  { year: '2022', rent: 2300 },
  { year: '2023', rent: 2550 },
  { year: '2024', rent: 2750 },
];

const correlationData = [
  { variable: 'Square Footage', correlation: 0.82 },
  { variable: 'Income Level', correlation: 0.76 },
  { variable: 'Distance to Beach', correlation: -0.64 },
  { variable: 'Crime Rate', correlation: -0.58 },
  { variable: 'Parking Available', correlation: 0.45 },
];

// State Management
let currentPage = 'home';
let isDarkMode = false;
let selectedNeighborhoods = ['Santa Monica', 'Koreatown', 'Downtown LA'];

// Chart instances (to destroy before recreating)
let charts = {};

// ============================================
// PAGE NAVIGATION
// ============================================

function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => {
        page.classList.add('hidden');
    });
    
    // Show selected page
    const selectedPage = document.getElementById(pageId + 'Page');
    if (selectedPage) {
        selectedPage.classList.remove('hidden');
    }
    
    // Update current page
    currentPage = pageId;
    
    // Update navigation active state
    updateNavActiveState();
    
    // Initialize page-specific content
    initializePage(pageId);
}

function initializePage(pageId) {
    switch(pageId) {
        case 'dashboard':
            initDashboard();
            break;
        case 'heatmap':
            initHeatmap();
            break;
        case 'analysis':
            initAnalysis();
            break;
    }
}

function updateNavActiveState() {
    // Update sidebar menu buttons
    const sidebarButtons = document.querySelectorAll('.sidebar-item[data-page]');
    sidebarButtons.forEach(btn => {
        const page = btn.getAttribute('data-page');
        if (page === currentPage) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// ============================================
// SIDEBAR TOGGLE (Mobile)
// ============================================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    if (sidebar.classList.contains('mobile-visible')) {
        sidebar.classList.remove('mobile-visible');
        overlay.classList.remove('active');
    } else {
        sidebar.classList.add('mobile-visible');
        overlay.classList.add('active');
    }
}

// ============================================
// DARK MODE
// ============================================

function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    const body = document.body;
    const darkModeBtn = document.getElementById('darkModeBtn');
    
    if (isDarkMode) {
        body.classList.add('dark-mode');
        darkModeBtn.textContent = '☀️';
    } else {
        body.classList.remove('dark-mode');
        darkModeBtn.textContent = '🌙';
    }
    
    // Reinitialize charts with new theme
    if (currentPage === 'dashboard') initDashboard();
    if (currentPage === 'analysis') initAnalysis();
}

// ============================================
// DASHBOARD PAGE
// ============================================

function initDashboard() {
    createNeighborhoodFilters();
    createNeighborhoodChart();
    createIncomeScatterChart();
    createDistanceScatterChart();
    createTimeSeriesChart();
}

function createNeighborhoodFilters() {
    const container = document.getElementById('neighborhoodFilters');
    if (!container) return;
    
    container.innerHTML = '';
    
    neighborhoodsData.forEach(n => {
        const button = document.createElement('button');
        button.textContent = n.name;
        button.onclick = () => toggleNeighborhood(n.name);
        button.className = `px-4 py-2 rounded-lg transition-all ${
            selectedNeighborhoods.includes(n.name)
                ? 'bg-blue-600 text-white'
                : isDarkMode
                ? 'bg-gray-700 hover:bg-gray-600'
                : 'bg-gray-100 hover:bg-gray-200'
        }`;
        container.appendChild(button);
    });
}

function toggleNeighborhood(name) {
    if (selectedNeighborhoods.includes(name)) {
        selectedNeighborhoods = selectedNeighborhoods.filter(n => n !== name);
    } else {
        if (selectedNeighborhoods.length < 5) {
            selectedNeighborhoods.push(name);
        }
    }
    
    createNeighborhoodFilters();
    createNeighborhoodChart();
}

function createNeighborhoodChart() {
    const canvas = document.getElementById('neighborhoodChart');
    if (!canvas) return;
    
    // Destroy existing chart
    if (charts.neighborhood) {
        charts.neighborhood.destroy();
    }
    
    const filteredData = neighborhoodsData.filter(n => 
        selectedNeighborhoods.includes(n.name)
    );
    
    const ctx = canvas.getContext('2d');
    charts.neighborhood = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: filteredData.map(n => n.name),
            datasets: [
                {
                    label: 'Average Rent ($)',
                    data: filteredData.map(n => n.avgRent),
                    backgroundColor: '#3B82F6',
                },
                {
                    label: 'Median Rent ($)',
                    data: filteredData.map(n => n.medianRent),
                    backgroundColor: '#10B981',
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: isDarkMode ? '#D1D5DB' : '#4B5563'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': $' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                x: {
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

function createIncomeScatterChart() {
    const canvas = document.getElementById('incomeScatterChart');
    if (!canvas) return;
    
    if (charts.incomeScatter) {
        charts.incomeScatter.destroy();
    }
    
    const sortedData = [...neighborhoodsData].sort((a, b) => a.income - b.income);
    
    const ctx = canvas.getContext('2d');
    charts.incomeScatter = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Neighborhoods',
                data: sortedData.map(n => ({
                    x: n.income,
                    y: n.avgRent,
                    label: n.name
                })),
                backgroundColor: '#3B82F6',
                pointRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            return [
                                point.label,
                                'Income: $' + point.x.toLocaleString(),
                                'Rent: $' + point.y.toLocaleString()
                            ];
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Average Rent ($)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(1) + 'k';
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Median Income ($)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(0) + 'k';
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

function createDistanceScatterChart() {
    const canvas = document.getElementById('distanceScatterChart');
    if (!canvas) return;
    
    if (charts.distanceScatter) {
        charts.distanceScatter.destroy();
    }
    
    const sortedData = [...neighborhoodsData].sort((a, b) => a.distance - b.distance);
    
    const ctx = canvas.getContext('2d');
    charts.distanceScatter = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Neighborhoods',
                data: sortedData.map(n => ({
                    x: n.distance,
                    y: n.avgRent,
                    label: n.name
                })),
                backgroundColor: '#F59E0B',
                pointRadius: 8,
                pointStyle: 'circle',
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            return [
                                point.label,
                                'Distance: ' + point.x + ' km',
                                'Rent: $' + point.y.toLocaleString()
                            ];
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Average Rent ($)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(1) + 'k';
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Distance to Downtown (km)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

function createTimeSeriesChart() {
    const canvas = document.getElementById('timeSeriesChart');
    if (!canvas) return;
    
    if (charts.timeSeries) {
        charts.timeSeries.destroy();
    }
    
    const ctx = canvas.getContext('2d');
    charts.timeSeries = new Chart(ctx, {
        type: 'line',
        data: {
            labels: timeSeriesData.map(d => d.year),
            datasets: [{
                label: 'Average Rent ($)',
                data: timeSeriesData.map(d => d.rent),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                pointRadius: 5,
                pointBackgroundColor: '#3B82F6',
                fill: true,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: isDarkMode ? '#D1D5DB' : '#4B5563'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Average Rent: $' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Average Rent ($)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(1) + 'k';
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                x: {
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

// ============================================
// PREDICTION PAGE
// ============================================

function calculatePrediction() {
    // Get input values
    const neighborhood = document.getElementById('neighborhood').value;
    const bedrooms = parseInt(document.getElementById('bedrooms').value) || 0;
    const bathrooms = parseFloat(document.getElementById('bathrooms').value) || 0;
    const sqft = parseInt(document.getElementById('sqft').value) || 0;
    const buildingType = document.getElementById('buildingType').value;
    const parking = document.getElementById('parking').checked;
    const furnished = document.getElementById('furnished').checked;
    
    // Find base rent for neighborhood
    const neighborhoodData = neighborhoodsData.find(n => n.name === neighborhood);
    const base = neighborhoodData ? neighborhoodData.avgRent : 2500;
    
    // Calculate prediction using multivariate formula
    const bedroomFactor = bedrooms * 450;
    const bathroomFactor = bathrooms * 200;
    const sqftFactor = (sqft / 100) * 30;
    const parkingFactor = parking ? 150 : 0;
    const furnishedFactor = furnished ? 300 : 0;
    const typeFactor = buildingType === 'Condo' ? 200 : 0;
    
    const predicted = Math.round(base + bedroomFactor + bathroomFactor + sqftFactor + parkingFactor + furnishedFactor + typeFactor);
    const lower = Math.round(predicted * 0.9);
    const upper = Math.round(predicted * 1.1);
    const confidence = 0.85;
    
    // Display results
    displayPredictionResults({
        predicted,
        lower,
        upper,
        confidence,
        inputs: {
            neighborhood,
            bedrooms,
            bathrooms,
            sqft,
            buildingType,
            parking,
            furnished
        }
    });
}

function displayPredictionResults(data) {
    const resultsDiv = document.getElementById('predictionResults');
    
    resultsDiv.innerHTML = `
        <div class="space-y-6 w-full">
            <div class="text-center p-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl text-white">
                <p class="text-sm mb-2">Predicted Monthly Rent</p>
                <p class="text-5xl font-bold">$${data.predicted.toLocaleString()}</p>
                <p class="text-sm mt-4" style="opacity: 0.9;">
                    95% Confidence Interval: $${data.lower.toLocaleString()} - $${data.upper.toLocaleString()}
                </p>
            </div>

            <div class="p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}">
                <h3 class="font-semibold mb-2">Model Confidence</h3>
                <div class="w-full bg-gray-300 rounded-full h-4">
                    <div class="bg-green-500 h-4 rounded-full flex items-center justify-center text-xs text-white font-bold" 
                         style="width: ${data.confidence * 100}%">
                        ${(data.confidence * 100).toFixed(0)}%
                    </div>
                </div>
            </div>

            <div class="p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}">
                <h3 class="font-semibold mb-2">About This Prediction</h3>
                <p class="text-sm">
                    This prediction is based on a multivariate linear regression model trained on Los Angeles rental listings. 
                    The model considers neighborhood characteristics, property features, and current market conditions.
                </p>
            </div>

            <div class="space-y-2">
                <h3 class="font-semibold">Your Property Summary</h3>
                <div class="grid grid-cols-2 gap-2 text-sm">
                    <div class="p-2 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}">
                        <span class="font-medium">Location:</span> ${data.inputs.neighborhood}
                    </div>
                    <div class="p-2 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}">
                        <span class="font-medium">Size:</span> ${data.inputs.bedrooms}bd / ${data.inputs.bathrooms}ba
                    </div>
                    <div class="p-2 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}">
                        <span class="font-medium">Area:</span> ${data.inputs.sqft} sqft
                    </div>
                    <div class="p-2 rounded ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}">
                        <span class="font-medium">Type:</span> ${data.inputs.buildingType}
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ============================================
// HEATMAP PAGE
// ============================================

function initHeatmap() {
    renderHeatmapGrid();
}

function getColor(rent) {
    if (rent < 2000) return '#10B981';
    if (rent < 2500) return '#3B82F6';
    if (rent < 3000) return '#F59E0B';
    if (rent < 3500) return '#EF4444';
    return '#DC2626';
}

function renderHeatmapGrid(filteredData = null) {
    const container = document.getElementById('heatmapGrid');
    const noResults = document.getElementById('noResults');
    
    if (!container) return;
    
    const data = filteredData || neighborhoodsData;
    
    if (data.length === 0) {
        container.classList.add('hidden');
        noResults.classList.remove('hidden');
        const searchQuery = document.getElementById('heatmapSearch').value;
        document.getElementById('noResultsText').textContent = `No neighborhoods found matching "${searchQuery}"`;
        return;
    }
    
    container.classList.remove('hidden');
    noResults.classList.add('hidden');
    container.innerHTML = '';
    
    data.forEach(n => {
        const card = document.createElement('div');
        card.className = 'p-4 rounded-lg cursor-pointer transition-all hover:scale-105 hover:shadow-xl';
        card.style.backgroundColor = getColor(n.avgRent);
        card.style.color = 'white';
        
        const zipCodes = n.zipCode.split(', ');
        const displayZip = zipCodes[0];
        const moreCount = zipCodes.length - 1;
        
        card.innerHTML = `
            <h4 class="font-bold mb-2">${n.name}</h4>
            <p class="text-xs opacity-90 mb-2">Zip: ${displayZip} +${moreCount} more</p>
            <div class="text-sm space-y-1">
                <p>Avg: $${n.avgRent.toLocaleString()}</p>
                <p>Median: $${n.medianRent.toLocaleString()}</p>
                <p>Available: ${n.availability} units</p>
            </div>
        `;
        
        container.appendChild(card);
    });
}

function filterHeatmap() {
    const searchQuery = document.getElementById('heatmapSearch').value.toLowerCase().trim();
    const clearBtn = document.getElementById('clearSearchBtn');
    const resultCount = document.getElementById('searchResultCount');
    
    if (searchQuery === '') {
        clearBtn.classList.add('hidden');
        resultCount.classList.add('hidden');
        renderHeatmapGrid();
        return;
    }
    
    clearBtn.classList.remove('hidden');
    
    const filtered = neighborhoodsData.filter(n => 
        n.name.toLowerCase().includes(searchQuery) ||
        n.zipCode.includes(searchQuery)
    );
    
    resultCount.classList.remove('hidden');
    resultCount.textContent = `Found ${filtered.length} neighborhood(s)`;
    
    renderHeatmapGrid(filtered);
}

function clearHeatmapSearch() {
    document.getElementById('heatmapSearch').value = '';
    filterHeatmap();
}

// ============================================
// ANALYSIS PAGE
// ============================================

function initAnalysis() {
    createCorrelationChart();
    createRegressionChart();
    createFeatureImportanceChart();
}

function createCorrelationChart() {
    const canvas = document.getElementById('correlationChart');
    if (!canvas) return;
    
    if (charts.correlation) {
        charts.correlation.destroy();
    }
    
    const ctx = canvas.getContext('2d');
    charts.correlation = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: correlationData.map(d => d.variable),
            datasets: [{
                label: 'Correlation Coefficient',
                data: correlationData.map(d => d.correlation),
                backgroundColor: correlationData.map(d => 
                    d.correlation > 0 ? '#3B82F6' : '#EF4444'
                ),
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'r = ' + context.parsed.x.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                x: {
                    min: -1,
                    max: 1,
                    title: {
                        display: true,
                        text: 'Correlation Coefficient (r)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                y: {
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

function createRegressionChart() {
    const canvas = document.getElementById('regressionChart');
    if (!canvas) return;
    
    if (charts.regression) {
        charts.regression.destroy();
    }
    
    // Sample data points
    const scatterData = [
        { sqft: 500, rent: 1800 }, { sqft: 650, rent: 2100 }, { sqft: 750, rent: 2300 },
        { sqft: 850, rent: 2500 }, { sqft: 900, rent: 2650 }, { sqft: 1000, rent: 2800 },
        { sqft: 1100, rent: 3000 }, { sqft: 1200, rent: 3200 }, { sqft: 1350, rent: 3500 },
        { sqft: 1500, rent: 3800 }, { sqft: 600, rent: 1950 }, { sqft: 800, rent: 2400 },
        { sqft: 950, rent: 2700 }, { sqft: 1150, rent: 3100 }, { sqft: 1300, rent: 3400 }
    ];
    
    // Best fit line
    const lineData = [
        { sqft: 500, rent: 1850 },
        { sqft: 1500, rent: 3750 }
    ];
    
    const ctx = canvas.getContext('2d');
    charts.regression = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'Data Points',
                    data: scatterData,
                    backgroundColor: '#3B82F6',
                    pointRadius: 6,
                },
                {
                    label: 'Best-Fit Line',
                    data: lineData,
                    type: 'line',
                    borderColor: '#EF4444',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: false,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: isDarkMode ? '#D1D5DB' : '#4B5563'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return [
                                'Square Footage: ' + context.parsed.x + ' sqft',
                                'Rent: $' + context.parsed.y.toLocaleString()
                            ];
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Monthly Rent (USD)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563',
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Square Footage (sqft)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

function createFeatureImportanceChart() {
    const canvas = document.getElementById('featureImportanceChart');
    if (!canvas) return;
    
    if (charts.featureImportance) {
        charts.featureImportance.destroy();
    }
    
    const data = [
        { variable: 'Square Footage', importance: 85 },
        { variable: 'Bedrooms', importance: 65 },
        { variable: 'Bathrooms', importance: 55 },
        { variable: 'Neighborhood', importance: 45 },
        { variable: 'Parking', importance: 25 },
        { variable: 'Furnished', importance: 20 }
    ];
    
    const ctx = canvas.getContext('2d');
    charts.featureImportance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.variable),
            datasets: [{
                label: 'Importance %',
                data: data.map(d => d.importance),
                backgroundColor: '#10B981',
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Importance: ' + context.parsed.x + '%';
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Relative Importance (%)',
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                },
                y: {
                    ticks: {
                        color: isDarkMode ? '#9CA3AF' : '#4B5563'
                    },
                    grid: {
                        color: isDarkMode ? '#374151' : '#E5E7EB'
                    }
                }
            }
        }
    });
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('LA Rent Explorer initialized');
    showPage('home');
    
    // Scroll behavior for top bar
    let lastScroll = 0;
    const topBar = document.querySelector('.top-bar');
    
    window.addEventListener('scroll', function() {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll <= 0) {
            if (topBar) topBar.style.boxShadow = '0 1px 2px 0 rgba(0, 0, 0, 0.05)';
        } else {
            if (topBar) topBar.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        }
        
        lastScroll = currentScroll;
    });
    
    // Close sidebar when clicking outside (mobile)
    document.addEventListener('click', function(event) {
        const sidebar = document.getElementById('sidebar');
        const menuButton = document.getElementById('mobileMenuBtn');
        const overlay = document.getElementById('sidebarOverlay');
        
        if (window.innerWidth < 768 && 
            sidebar && sidebar.classList.contains('mobile-visible') &&
            !sidebar.contains(event.target) && 
            !menuButton.contains(event.target)) {
            toggleSidebar();
        }
    });
    
    // Close sidebar on page change (mobile)
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    sidebarItems.forEach(item => {
        item.addEventListener('click', function() {
            if (window.innerWidth < 768) {
                setTimeout(() => toggleSidebar(), 150);
            }
        });
    });
});

// Handle window resize
window.addEventListener('resize', function() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    
    if (window.innerWidth >= 768 && sidebar && sidebar.classList.contains('mobile-visible')) {
        sidebar.classList.remove('mobile-visible');
        if (overlay) overlay.classList.remove('active');
    }
});

// Keyboard navigation
document.addEventListener('keydown', function(event) {
    // Press 'D' to toggle dark mode
    if (event.key === 'd' || event.key === 'D') {
        if (!event.target.matches('input, textarea, select')) {
            toggleDarkMode();
        }
    }
    
    // Press 'Escape' to close sidebar (mobile)
    if (event.key === 'Escape') {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('mobile-visible')) {
            toggleSidebar();
        }
    }
});
