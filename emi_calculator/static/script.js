document.getElementById('emiForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const principal = document.getElementById('principal').value;
    const rate = document.getElementById('rate').value;
    const tenure = document.getElementById('tenure').value;
    const tenure_type = document.getElementById('tenure_type').value;

    const calculateBtn = document.querySelector('.calculate-btn');
    const originalBtnText = calculateBtn.textContent;
    calculateBtn.textContent = 'Calculating...';
    calculateBtn.disabled = true;

    try {
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                principal: principal,
                rate: rate,
                tenure: tenure,
                tenure_type: tenure_type
            }),
        });

        if (!response.ok) {
            throw new Error('Calculation failed');
        }

        const data = await response.json();
        displayResults(data);
        displaySchedule(data.schedule);

    } catch (error) {
        alert('An error occurred: ' + error.message);
    } finally {
        calculateBtn.textContent = originalBtnText;
        calculateBtn.disabled = false;
    }
});

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(amount);
}

function displayResults(data) {
    document.getElementById('monthly-emi').textContent = formatCurrency(data.emi);
    document.getElementById('total-interest').textContent = formatCurrency(data.total_interest);
    document.getElementById('total-payment').textContent = formatCurrency(data.total_payment);
    
    document.getElementById('results').classList.remove('hidden');
}

function displaySchedule(schedule) {
    const tbody = document.querySelector('#schedule-table tbody');
    tbody.innerHTML = '';

    schedule.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.month}</td>
            <td>${formatCurrency(row.principal_payment)}</td>
            <td>${formatCurrency(row.interest_payment)}</td>
            <td>${formatCurrency(row.emi)}</td>
            <td>${formatCurrency(row.balance)}</td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('schedule-container').classList.remove('hidden');
}
