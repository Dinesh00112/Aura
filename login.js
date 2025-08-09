// Login Page JavaScript
class LoginApp {
    constructor() {
        this.otpTimer = null;
        this.otpTimeLeft = 30;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Name input validation
        const nameInput = document.getElementById('user-name');
        if (nameInput) {
            nameInput.addEventListener('input', (e) => {
                this.validateName(e.target.value);
            });
        }

        // Mobile number input validation
        const mobileInput = document.getElementById('mobile-number');
        if (mobileInput) {
            mobileInput.addEventListener('input', (e) => {
                // Only allow digits
                e.target.value = e.target.value.replace(/\D/g, '');
                
                // Validate Indian mobile number
                this.validateMobileNumber(e.target.value);
            });
        }

        // OTP input handling
        const otpInputs = document.querySelectorAll('.otp-input');
        otpInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                // Only allow digits
                e.target.value = e.target.value.replace(/\D/g, '');
                
                // Auto-focus next input
                if (e.target.value && index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                }
            });
            
            input.addEventListener('keydown', (e) => {
                // Handle backspace
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    otpInputs[index - 1].focus();
                }
            });
        });
    }

    validateName(name) {
        const errorElement = document.getElementById('name-error');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        
        // Name validation (at least 2 characters, only letters and spaces)
        const isValid = /^[a-zA-Z\s]{2,}$/.test(name.trim());
        
        if (name.trim().length === 0) {
            errorElement.classList.add('hidden');
            this.checkFormValidity();
        } else if (isValid && name.trim().length >= 2) {
            errorElement.classList.remove('hidden');
            errorElement.textContent = '✓ Valid name';
            errorElement.style.color = '#10B981';
            errorElement.style.borderLeftColor = '#10B981';
            errorElement.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
            this.checkFormValidity();
        } else {
            errorElement.classList.remove('hidden');
            errorElement.textContent = 'Please enter a valid name (letters and spaces only, minimum 2 characters)';
            errorElement.style.color = '#EF4444';
            errorElement.style.borderLeftColor = '#EF4444';
            errorElement.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            sendOtpBtn.disabled = true;
        }
    }

    checkFormValidity() {
        const nameInput = document.getElementById('user-name');
        const mobileInput = document.getElementById('mobile-number');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        
        const nameValid = /^[a-zA-Z\s]{2,}$/.test(nameInput.value.trim());
        const mobileValid = /^[6-9]\d{9}$/.test(mobileInput.value);
        
        sendOtpBtn.disabled = !(nameValid && mobileValid);
    }

    validateMobileNumber(number) {
        const errorElement = document.getElementById('mobile-error');
        
        // Indian mobile number validation (10 digits, starting with 6-9)
        const isValid = /^[6-9]\d{9}$/.test(number);
        
        if (number.length === 0) {
            errorElement.classList.add('hidden');
            this.checkFormValidity();
        } else if (number.length === 10 && isValid) {
            errorElement.classList.remove('hidden');
            errorElement.textContent = '✓ Valid mobile number';
            errorElement.style.color = '#10B981';
            errorElement.style.borderLeftColor = '#10B981';
            errorElement.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
            this.checkFormValidity();
        } else {
            errorElement.classList.remove('hidden');
            errorElement.textContent = 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9';
            errorElement.style.color = '#EF4444';
            errorElement.style.borderLeftColor = '#EF4444';
            errorElement.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            const sendOtpBtn = document.getElementById('send-otp-btn');
            sendOtpBtn.disabled = true;
        }
    }

    async sendOTP() {
        const nameInput = document.getElementById('user-name');
        const mobileInput = document.getElementById('mobile-number');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        const otpSection = document.getElementById('otp-section');
        const maskedNumber = document.getElementById('masked-number');
        const btnText = sendOtpBtn.querySelector('.btn-text');
        const buttonLoader = sendOtpBtn.querySelector('.button-loader');
        
        const userName = nameInput.value.trim();
        const mobileNumber = mobileInput.value;
        
        if (!userName || !/^[a-zA-Z\s]{2,}$/.test(userName)) {
            this.showNotification('Please enter a valid name', 'warning');
            return;
        }
        
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            this.showNotification('Please enter a valid mobile number', 'warning');
            return;
        }
        
        // Show loading
        sendOtpBtn.disabled = true;
        btnText.textContent = 'Sending OTP...';
        buttonLoader.classList.remove('hidden');
        
        // Simulate OTP sending
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Show OTP section
        otpSection.classList.remove('hidden');
        maskedNumber.textContent = `+91 ${mobileNumber.slice(0, 2)}****${mobileNumber.slice(-2)}`;
        
        // Reset button
        btnText.textContent = 'OTP Sent';
        buttonLoader.classList.add('hidden');
        
        // Start timer
        this.startOtpTimer();
        
        // Focus first OTP input
        document.querySelector('.otp-input').focus();
        
        this.showNotification('OTP sent successfully!', 'success');
    }

    startOtpTimer() {
        this.otpTimeLeft = 30;
        const timerElement = document.getElementById('timer');
        const resendBtn = document.querySelector('.resend-otp-btn');
        
        resendBtn.disabled = true;
        resendBtn.style.opacity = '0.5';
        
        this.otpTimer = setInterval(() => {
            this.otpTimeLeft--;
            timerElement.textContent = this.otpTimeLeft;
            
            if (this.otpTimeLeft <= 0) {
                clearInterval(this.otpTimer);
                resendBtn.disabled = false;
                resendBtn.style.opacity = '1';
                timerElement.parentElement.textContent = 'You can now resend OTP';
            }
        }, 1000);
    }

    async resendOTP() {
        await this.sendOTP();
    }

    async verifyOTP() {
        const otpInputs = document.querySelectorAll('.otp-input');
        const otp = Array.from(otpInputs).map(input => input.value).join('');
        
        if (otp.length !== 6) {
            this.showNotification('Please enter complete OTP', 'warning');
            return;
        }
        
        const verifyBtn = document.querySelector('.verify-otp-btn');
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';
        
        // Simulate OTP verification
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // For demo, accept any 6-digit OTP
        if (otp === '123456' || otp.length === 6) {
            // Create user profile
            const userName = document.getElementById('user-name').value.trim();
            const mobileNumber = document.getElementById('mobile-number').value;
            const currentUser = {
                name: userName,
                phone: `+91 ${mobileNumber}`,
                
                joinDate: new Date().toISOString(),
                totalRides: Math.floor(Math.random() * 200) + 50,
                totalSpent: Math.floor(Math.random() * 20000) + 5000,
                milesTravel: (Math.random() * 10 + 2).toFixed(1) + 'k'
            };
            
            // Save to localStorage
            localStorage.setItem('auraUser', JSON.stringify(currentUser));
            
            // Clear timer
            if (this.otpTimer) {
                clearInterval(this.otpTimer);
            }
            
            // Show success and redirect
            this.showNotification('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } else {
            this.showNotification('Invalid OTP. Please try again.', 'warning');
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verify & Continue';
        }
    }

    generateIndianName() {
        const firstNames = [
            'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
            'Aadhya', 'Ananya', 'Diya', 'Ira', 'Kavya', 'Kiara', 'Myra', 'Pihu', 'Saanvi', 'Sara',
            'Rahul', 'Rohit', 'Amit', 'Suresh', 'Rajesh', 'Vikram', 'Priya', 'Pooja', 'Sunita', 'Meera'
        ];
        
        const lastNames = [
            'Sharma', 'Verma', 'Gupta', 'Agarwal', 'Jain', 'Bansal', 'Garg', 'Mittal', 'Goyal', 'Jindal',
            'Kumar', 'Singh', 'Patel', 'Shah', 'Mehta', 'Joshi', 'Desai', 'Modi', 'Thakur', 'Yadav'
        ];
        
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        
        return `${firstName} ${lastName}`;
    }

    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'warning' ? '#F59E0B' : type === 'success' ? '#10B981' : '#6366F1'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            z-index: 3000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 300px;
            font-weight: 500;
        `;
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Auto-remove
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 4000);
    }
}

// Global functions for HTML onclick handlers
function sendOTP() {
    window.loginApp.sendOTP();
}

function resendOTP() {
    window.loginApp.resendOTP();
}

function verifyOTP() {
    window.loginApp.verifyOTP();
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.loginApp = new LoginApp();
});