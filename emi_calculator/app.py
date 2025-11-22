from flask import Flask, render_template, request, jsonify
import math

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        principal = float(data['principal'])
        rate_annual = float(data['rate'])
        tenure = float(data['tenure'])
        tenure_type = data['tenure_type']

        if tenure_type == 'years':
            tenure_months = int(tenure * 12)
        else:
            tenure_months = int(tenure)

        if principal <= 0 or rate_annual < 0 or tenure_months <= 0:
             return jsonify({'error': 'Invalid input values'}), 400

        # Monthly interest rate
        rate_monthly = rate_annual / (12 * 100)

        # EMI Calculation
        if rate_monthly == 0:
             emi = principal / tenure_months
        else:
            emi = (principal * rate_monthly * math.pow(1 + rate_monthly, tenure_months)) / (math.pow(1 + rate_monthly, tenure_months) - 1)
        
        emi = round(emi, 2)
        
        # Amortization Schedule
        schedule = []
        balance = principal
        total_interest = 0
        
        for month in range(1, tenure_months + 1):
            interest_payment = balance * rate_monthly
            principal_payment = emi - interest_payment
            
            # Handle last month rounding issues
            if month == tenure_months:
                principal_payment = balance
                emi = principal_payment + interest_payment # Adjust last EMI slightly if needed
                balance = 0
            else:
                balance -= principal_payment
            
            total_interest += interest_payment
            
            schedule.append({
                'month': month,
                'principal_payment': round(principal_payment, 2),
                'interest_payment': round(interest_payment, 2),
                'balance': round(max(0, balance), 2), # Ensure no negative zero
                'emi': round(emi, 2)
            })

        total_payment = principal + total_interest

        return jsonify({
            'emi': emi,
            'total_interest': round(total_interest, 2),
            'total_payment': round(total_payment, 2),
            'schedule': schedule
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
