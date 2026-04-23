// Global Chart.js Settings for Light Theme
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.scale.grid.color = 'rgba(0, 0, 0, 0.05)';

const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#1e293b',
            titleColor: '#fff',
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 8,
            displayColors: true
        }
    },
    animation: {
        duration: 1500,
        easing: 'easeOutQuart'
    },
    scales: {
        x: { grid: { display: false } },
        y: { border: { display: false } }
    }
};

function updateChartTheme(isDark) {
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    Chart.defaults.scale.grid.color = gridColor;

    for (const id in Chart.instances) {
        const chart = Chart.instances[id];
        if (chart.options.scales.x && chart.options.scales.x.grid) {
            chart.options.scales.x.grid.color = gridColor;
        }
        if (chart.options.scales.y && chart.options.scales.y.grid) {
            chart.options.scales.y.grid.color = gridColor;
        }
        chart.update();
    }
}

// Number Counter Animation
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    counters.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const suffix = counter.getAttribute('data-suffix') || '';
        const duration = 1500;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quart
            const ease = 1 - Math.pow(1 - progress, 4);
            const current = target * ease;

            if (target % 1 !== 0) {
                counter.textContent = current.toFixed(1) + suffix;
            } else {
                counter.textContent = Math.floor(current) + suffix;
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = target + suffix;
            }
        }
        requestAnimationFrame(update);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    
    // Start Counters
    animateCounters();
    
    // Theme Toggle Logic
    const themeBtn = document.getElementById('themeToggleBtn');
    themeBtn.addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') !== 'dark';
        if (isDark) {
            document.body.setAttribute('data-theme', 'dark');
        } else {
            document.body.removeAttribute('data-theme');
        }
        updateChartTheme(isDark);
    });

    // Sidebar active state & view toggle logic
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const dashboardGrids = [document.getElementById('overview'), document.getElementById('training'), document.getElementById('comparison')];
    const conclusionsView = document.getElementById('conclusions');

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            const targetId = this.getAttribute('href').substring(1);
            
            if (targetId === 'conclusions') {
                e.preventDefault();
                if (dashboardGrids[0]) dashboardGrids.forEach(el => el.classList.add('hidden'));
                if (conclusionsView) conclusionsView.classList.remove('hidden');
            } else {
                if (dashboardGrids[0]) dashboardGrids.forEach(el => el.classList.remove('hidden'));
                if (conclusionsView) conclusionsView.classList.add('hidden');
            }
        });
    });

    // 1. Accuracy Insights (Line Chart - Smooth curves like Visitor Insights)
    const accCtx = document.getElementById('accuracyChart').getContext('2d');
    new Chart(accCtx, {
        type: 'line',
        data: {
            labels: ['Epoch 1', 'Epoch 3', 'Epoch 6', 'Epoch 9', 'Epoch 12', 'Epoch 15'],
            datasets: [
                {
                    label: 'Train Acc',
                    data: [26.6, 43.8, 53.1, 61.7, 68.9, 72.2],
                    borderColor: '#a855f7', // Purple
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'Val Acc',
                    data: [38.0, 45.3, 50.0, 53.0, 55.5, 55.9],
                    borderColor: '#ec4899', // Pink
                    backgroundColor: 'transparent',
                    borderWidth: 3,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'Baseline',
                    data: [25.8, 25.8, 25.8, 25.8, 25.8, 25.8],
                    borderColor: '#10b981', // Green
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    tension: 0,
                    pointRadius: 0
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                x: { grid: { display: false } },
                y: { min: 20, max: 80, border: { display: false }, ticks: { stepSize: 20 } }
            }
        }
    });

    // 2. Model Performance - Accuracy vs Time (Bar Chart similar to Total Revenue)
    const compCtx = document.getElementById('modelCompChart').getContext('2d');
    new Chart(compCtx, {
        type: 'bar',
        data: {
            labels: ['Baseline', 'Improved', 'ResNet (Adam)', 'ResNet (Cos)'],
            datasets: [
                {
                    label: 'Accuracy (%)',
                    data: [25.89, 36.67, 54.61, 55.90],
                    backgroundColor: '#3b82f6', // Blue
                    borderRadius: 4,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Time (min)',
                    data: [12.9, 56.2, 37.3, 37.1],
                    backgroundColor: '#10b981', // Green
                    borderRadius: 4,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true, border: { display: false }, ticks: { stepSize: 20 } }
            }
        }
    });

    // 3. Validation Loss (Line chart with gradient fill like Customer Satisfaction)
    const lossCtx = document.getElementById('lossChart').getContext('2d');
    
    // Create Gradients
    let gradientBlue = lossCtx.createLinearGradient(0, 0, 0, 200);
    gradientBlue.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
    gradientBlue.addColorStop(1, 'rgba(59, 130, 246, 0)');
    
    let gradientGreen = lossCtx.createLinearGradient(0, 0, 0, 200);
    gradientGreen.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
    gradientGreen.addColorStop(1, 'rgba(16, 185, 129, 0)');

    new Chart(lossCtx, {
        type: 'line',
        data: {
            labels: ['1', '3', '6', '9', '12', '15'],
            datasets: [
                {
                    label: 'ResNet (Adam)',
                    data: [2.48, 2.03, 1.95, 1.91, 1.93, 2.02],
                    borderColor: '#3b82f6',
                    backgroundColor: gradientBlue,
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 3
                },
                {
                    label: 'ResNet (Cosine)',
                    data: [2.59, 2.26, 2.08, 1.96, 1.87, 1.86],
                    borderColor: '#10b981',
                    backgroundColor: gradientGreen,
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 3
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                x: { display: false }, // hide x axis to look like the image
                y: { min: 1.5, max: 3.0, border: { display: false }, ticks: { display: false } }
            }
        }
    });

    // 4. Ablation Chart (Bar Chart similar to Volume vs Service)
    const ablationCtx = document.getElementById('ablationChart').getContext('2d');
    new Chart(ablationCtx, {
        type: 'bar',
        data: {
            labels: ['Epoch 2', 'Epoch 4', 'Epoch 6', 'Epoch 8', 'Epoch 10'],
            datasets: [
                {
                    label: 'With BN',
                    data: [14.3, 21.7, 24.8, 25.1, 31.0],
                    backgroundColor: '#3b82f6', // Blue
                    borderRadius: 4
                },
                {
                    label: 'Without BN',
                    data: [17.7, 26.0, 28.5, 32.1, 33.1],
                    backgroundColor: '#10b981', // Green
                    borderRadius: 4
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                x: { grid: { display: false } },
                y: { display: false, border: { display: false } } // clean look
            }
        }
    });

});
