// Main Application JavaScript
class AuraApp {
    constructor() {
        this.currentPage = 'login';
        this.isLoggedIn = false;
        this.currentUser = null;
        this.selectedRideType = 'standard';
        this.rideStatus = null;
        this.driverData = null;
        this.isLoading = false;
        this.map = null;
        this.pickupMarker = null;
        this.destinationMarker = null;
        this.driverMarker = null;
        this.routeLine = null;
        this.mapMode = 'pickup'; // 'pickup' or 'destination'
        this.pickupLocation = null;
        this.destinationLocation = null;
        this.otpTimer = null;
        this.otpTimeLeft = 30;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupAnimations();
        
        // Check login status and show appropriate page
        if (this.checkLoginStatus()) {
            this.showPage('home');
        } else {
            // Redirect to login page if not logged in
            window.location.href = 'login.html';
        }
    }

    checkLoginStatus() {
        const savedUser = localStorage.getItem('auraUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.isLoggedIn = true;
            this.currentPage = 'home'; 
            this.updateProfileInfo();
            return true;
        }
        return false;
    }

    setupEventListeners() {
        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        const logoutBtn = document.getElementById('logout-btn');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                if (page) {
                    this.showPage(page);
                    this.setActiveNavItem(item);
                    
                    // Close mobile menu
                    if (navMenu) navMenu.classList.remove('active');
                    if (navToggle) navToggle.classList.remove('active');
                }
            });
        });

        // Logout functionality
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }

        // Mobile menu toggle
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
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

        // Ride type selection
        const rideTypes = document.querySelectorAll('.ride-type');
        rideTypes.forEach(type => {
            type.addEventListener('click', () => {
                this.selectRideType(type);
            });
        });

        // Location inputs
        const pickupInput = document.getElementById('pickup-location');
        const destinationInput = document.getElementById('destination');

        // Map control buttons
        const pickupModeBtn = document.getElementById('pickup-mode-btn');
        const destinationModeBtn = document.getElementById('destination-mode-btn');

        pickupModeBtn.addEventListener('click', () => {
            this.setMapMode('pickup');
        });

        destinationModeBtn.addEventListener('click', () => {
            this.setMapMode('destination');
        });

        pickupInput.addEventListener('focus', () => {
            this.animateInput(pickupInput);
        });

        destinationInput.addEventListener('focus', () => {
            this.animateInput(destinationInput);
        });

        // Auto-suggestions simulation
        pickupInput.addEventListener('input', (e) => {
            if (e.target.value.length > 2) {
                this.showLocationSuggestions(e.target, 'pickup');
            }
        });

        destinationInput.addEventListener('input', (e) => {
            if (e.target.value.length > 2) {
                this.showLocationSuggestions(e.target, 'destination');
                this.updatePricing();
            }
        });

        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeRideStatus();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeRideStatus();
            }
        });
    }

    setupAnimations() {
        // Intersection Observer for animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        }, observerOptions);

        // Observe elements with data-aos attribute
        document.querySelectorAll('[data-aos]').forEach(el => {
            observer.observe(el);
        });

        // Animate feature cards
        const featureCards = document.querySelectorAll('.feature-card');
        featureCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
        });

        // Animate driver marker
        this.animateDriverMovement();
    }

    animateDriverMovement() {
        // Animate driver markers with subtle movement
        const driverMarkers = document.querySelectorAll('.driver-marker');
        driverMarkers.forEach((marker, index) => {
            // Add a subtle floating animation with different delays
            marker.style.animation = `driverFloat 3s ease-in-out infinite ${index * 0.5}s`;
        });
    }

    validateMobileNumber(number) {
        const errorElement = document.getElementById('mobile-error');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        
        // Indian mobile number validation (10 digits, starting with 6-9)
        const isValid = /^[6-9]\d{9}$/.test(number);
        
        if (number.length === 0) {
            errorElement.classList.add('hidden');
            sendOtpBtn.disabled = true;
        } else if (number.length === 10 && isValid) {
            errorElement.classList.add('hidden');
            sendOtpBtn.disabled = false;
        } else {
            errorElement.classList.remove('hidden');
            errorElement.textContent = 'Please enter a valid 10-digit mobile number starting with 6, 7, 8, or 9';
            sendOtpBtn.disabled = true;
        }
    }

    async sendOTP() {
        const mobileInput = document.getElementById('mobile-number');
        const sendOtpBtn = document.getElementById('send-otp-btn');
        const otpSection = document.getElementById('otp-section');
        const maskedNumber = document.getElementById('masked-number');
        
        const mobileNumber = mobileInput.value;
        
        if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
            this.showNotification('Please enter a valid mobile number', 'warning');
            return;
        }
        
        // Show loading
        sendOtpBtn.disabled = true;
        sendOtpBtn.innerHTML = `
            Sending OTP...
            <div class="button-loader">
                <div class="spinner"></div>
            </div>
        `;
        
        // Simulate OTP sending
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Show OTP section
        otpSection.classList.remove('hidden');
        maskedNumber.textContent = `+91 ${mobileNumber.slice(0, 2)}****${mobileNumber.slice(-2)}`;
        
        // Reset button
        sendOtpBtn.innerHTML = 'OTP Sent';
        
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
        const mobileInput = document.getElementById('mobile-number');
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
            const mobileNumber = document.getElementById('mobile-number').value;
            this.currentUser = {
                name: this.generateIndianName(),
                phone: `+91 ${mobileNumber}`,
                
                joinDate: new Date().toISOString(),
                totalRides: Math.floor(Math.random() * 200) + 50,
                totalSpent: Math.floor(Math.random() * 20000) + 5000,
                milesTravel: (Math.random() * 10 + 2).toFixed(1) + 'k'
            };
            
            // Save to localStorage
            localStorage.setItem('auraUser', JSON.stringify(this.currentUser));
            this.isLoggedIn = true;
            
            // Clear timer
            if (this.otpTimer) {
                clearInterval(this.otpTimer);
            }
            
            // Update profile
            this.updateProfileInfo();
            
            // Show success and redirect
            this.showNotification('Login successful! Welcome to Aura', 'success');
            setTimeout(() => {
                this.showPage('home');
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

    

    updateProfileInfo() {
        if (!this.currentUser) return;
        
        const profileName = document.getElementById('profile-name');
        const profilePhone = document.getElementById('profile-phone');
        
        
        if (profileName) profileName.textContent = this.currentUser.name;
        if (profilePhone) profilePhone.textContent = this.currentUser.phone;
       
        
        // Update stats
        const stats = document.querySelectorAll('.stat-number');
        if (stats.length >= 3) {
            stats[0].textContent = this.currentUser.totalRides;
            stats[1].textContent = `₹${this.currentUser.totalSpent.toLocaleString('en-IN')}`;
            stats[2].textContent = this.currentUser.milesTravel;
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('auraUser');
            this.currentUser = null;
            this.isLoggedIn = false;
            window.location.href = 'login.html';
            this.showNotification('Logged out successfully', 'info');
        }
    }

    showPage(pageId) {
        // Check if user is logged in for protected pages
        if (!this.isLoggedIn) {
            window.location.href = 'login.html';
            return;
        }
        
        // Hide all pages
        const pages = document.querySelectorAll('.page');
        pages.forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(`${pageId}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageId;
            
            // Trigger page-specific animations
            this.triggerPageAnimations(pageId);
        } else {
            // Fallback to home page if target page doesn't exist
            const homePage = document.getElementById('home-page');
            if (homePage) {
                homePage.classList.add('active');
                this.currentPage = 'home';
            }
        }
    }

    setActiveNavItem(activeItem) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });
        if (activeItem) {
            activeItem.classList.add('active');
        }
        
        // Set active nav item based on current page
        if (!activeItem) {
            const currentNavItem = document.querySelector(`[data-page="${this.currentPage}"]`);
            if (currentNavItem) {
                currentNavItem.classList.add('active');
            }
        }
    }

    triggerPageAnimations(pageId) {
        const page = document.getElementById(`${pageId}-page`);
        
        switch(pageId) {
            case 'booking':
                this.initializeMap();
                break;
            case 'history':
                this.animateHistoryItems();
                break;
            case 'profile':
                this.animateProfileElements();
                break;
        }
    }

    selectRideType(selectedType) {
        const rideTypes = document.querySelectorAll('.ride-type');
        rideTypes.forEach(type => {
            type.classList.remove('active');
        });
        
        selectedType.classList.add('active');
        this.selectedRideType = selectedType.getAttribute('data-type');
        
        // Update book button text
        const rideName = selectedType.querySelector('.ride-name').textContent;
        const bookButton = document.querySelector('.book-ride-btn');
        const btnText = bookButton.querySelector('.btn-text');
        if (btnText) {
            btnText.textContent = `Book ${rideName}`;
        }

        // Animate selection
        selectedType.style.transform = 'scale(1.05)';
        setTimeout(() => {
            selectedType.style.transform = 'scale(1)';
        }, 200);
    }

    swapLocations() {
        const pickupInput = document.getElementById('pickup-location');
        const destinationInput = document.getElementById('destination');
        
        const pickupValue = pickupInput.value;
        const destinationValue = destinationInput.value;
        
        // Animate swap
        const swapBtn = document.querySelector('.swap-btn');
        swapBtn.style.transform = 'rotate(180deg)';
        
        setTimeout(() => {
            pickupInput.value = destinationValue;
            destinationInput.value = pickupValue;
            swapBtn.style.transform = 'rotate(0deg)';
            this.updatePricing();
        }, 300);
    }

    initializeMap() {
        if (this.map) {
            return; // Map already initialized
        }

        // Initialize Leaflet map
        this.map = L.map('map', {
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: false
        }).setView([40.7128, -74.0060], 13); // Default to NYC

        // Add tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(this.map);

        // Add click event listener
        this.map.on('click', (e) => {
            this.handleMapClick(e);
        });

        // Add some sample driver markers
        this.addSampleDrivers();

        // Try to get user's location
        this.getCurrentLocation();
    }

    getCurrentLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    this.map.setView([lat, lng], 15);
                },
                (error) => {
                    console.log('Geolocation error:', error);
                    // Keep default location (NYC)
                }
            );
        }
    }

    setMapMode(mode) {
        this.mapMode = mode;
        
        // Update button states
        const pickupBtn = document.getElementById('pickup-mode-btn');
        const destinationBtn = document.getElementById('destination-mode-btn');
        const instruction = document.getElementById('map-instruction');
        
        pickupBtn.classList.remove('active');
        destinationBtn.classList.remove('active');
        
        if (mode === 'pickup') {
            pickupBtn.classList.add('active');
            instruction.textContent = 'Click on the map to set pickup location';
        } else {
            destinationBtn.classList.add('active');
            instruction.textContent = 'Click on the map to set destination';
        }
    }

    async handleMapClick(e) {
        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
        
        // Get address from coordinates (reverse geocoding)
        const address = await this.reverseGeocode(lat, lng);
        
        if (this.mapMode === 'pickup') {
            this.setPickupLocation(lat, lng, address);
        } else {
            this.setDestinationLocation(lat, lng, address);
        }
        
        // Update route if both locations are set
        if (this.pickupLocation && this.destinationLocation) {
            this.drawRoute();
            this.updatePricing();
        }
    }

    async reverseGeocode(lat, lng) {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
            const data = await response.json();
            
            if (data && data.display_name) {
                // Format the address nicely
                const parts = data.display_name.split(',');
                return parts.slice(0, 3).join(',').trim();
            }
        } catch (error) {
            console.error('Geocoding error:', error);
        }
        
        return `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    }

    setPickupLocation(lat, lng, address) {
        this.pickupLocation = { lat, lng, address };
        
        // Remove existing pickup marker
        if (this.pickupMarker) {
            this.map.removeLayer(this.pickupMarker);
        }
        
        // Create custom pickup marker
        const pickupIcon = L.divIcon({
            className: 'custom-pin-marker pickup-pin',
            html: `
                <div class="pin-container">
                    <div class="pin-head"></div>
                    <div class="pin-point"></div>
                    <div class="pin-shadow"></div>
                </div>
            `,
            iconSize: [30, 40],
            iconAnchor: [15, 40]
        });
        
        this.pickupMarker = L.marker([lat, lng], { icon: pickupIcon })
            .addTo(this.map)
            .bindPopup(`<strong>Pickup Location</strong><br>${address}`)
            .openPopup();
        
        // Update input field
        document.getElementById('pickup-location').value = address;
        
        // Auto-switch to destination mode
        this.setMapMode('destination');
        
        // Animate marker
        setTimeout(() => {
            this.pickupMarker.getElement().style.animation = 'pinBounce 0.6s ease-out, pinPulse 2s ease-in-out infinite 0.6s';
        }, 100);
    }

    setDestinationLocation(lat, lng, address) {
        this.destinationLocation = { lat, lng, address };
        
        // Remove existing destination marker
        if (this.destinationMarker) {
            this.map.removeLayer(this.destinationMarker);
        }
        
        // Create custom destination marker
        const destinationIcon = L.divIcon({
            className: 'custom-pin-marker destination-pin',
            html: `
                <div class="pin-container">
                    <div class="pin-head"></div>
                    <div class="pin-point"></div>
                    <div class="pin-shadow"></div>
                </div>
            `,
            iconSize: [30, 40],
            iconAnchor: [15, 40]
        });
        
        this.destinationMarker = L.marker([lat, lng], { icon: destinationIcon })
            .addTo(this.map)
            .bindPopup(`<strong>Destination</strong><br>${address}`)
            .openPopup();
        
        // Update input field
        document.getElementById('destination').value = address;
        
        // Animate marker
        setTimeout(() => {
            this.destinationMarker.getElement().style.animation = 'pinBounce 0.6s ease-out, pinPulse 2s ease-in-out infinite 0.6s';
        }, 100);
    }

    drawRoute() {
        // Remove existing route
        if (this.routeLine) {
            this.map.removeLayer(this.routeLine);
        }
        
        // Create a simple straight line route (in a real app, you'd use a routing service)
        const pickup = this.pickupLocation;
        const destination = this.destinationLocation;
        
        this.routeLine = L.polyline([
            [pickup.lat, pickup.lng],
            [destination.lat, destination.lng]
        ], {
            color: '#6366F1',
            weight: 4,
            opacity: 0.8,
            dashArray: '10, 5',
            className: 'route-line'
        }).addTo(this.map);
        
        // Fit map to show both markers
        const group = new L.featureGroup([this.pickupMarker, this.destinationMarker]);
        this.map.fitBounds(group.getBounds().pad(0.1));
    }

    addSampleDrivers() {
        // Add some sample driver markers around the map
        const drivers = [
            { lat: 28.7041, lng: 77.1025, name: 'Rajesh K.', rating: 4.9 },
            { lat: 28.6139, lng: 77.2090, name: 'Priya S.', rating: 4.8 },
            { lat: 28.5355, lng: 77.3910, name: 'Amit G.', rating: 4.7 },
            { lat: 28.4595, lng: 77.0266, name: 'Sunita M.', rating: 4.9 }
        ];
        
        drivers.forEach(driver => {
            const driverIcon = L.divIcon({
                className: 'custom-marker driver-marker',
                html: '🚗',
                iconSize: [35, 35],
                iconAnchor: [17.5, 17.5]
            });
            
            L.marker([driver.lat, driver.lng], { icon: driverIcon })
                .addTo(this.map)
                .bindPopup(`<strong>${driver.name}</strong><br>Rating: ${driver.rating} ⭐<br>Available now`);
        });
    }

    animateInput(input) {
        input.style.transform = 'scale(1.02)';
        setTimeout(() => {
            input.style.transform = 'scale(1)';
        }, 200);
    }

    showLocationSuggestions(input, type) {
        // Simulate location suggestions
        const suggestions = [
            'Connaught Place, New Delhi',
            'IGI Airport Terminal 3',
            'New Delhi Railway Station',
            'Select City Walk Mall, Saket',
            'Cyber City, Gurgaon'
        ];

        // Remove existing suggestions
        const existingSuggestions = input.parentNode.querySelector('.suggestions');
        if (existingSuggestions) {
            existingSuggestions.remove();
        }

        // Create suggestion dropdown
        const suggestionDiv = document.createElement('div');
        suggestionDiv.className = 'suggestions';
        suggestionDiv.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px);
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
            z-index: 1000;
            max-height: 200px;
            overflow-y: auto;
            margin-top: 5px;
        `;

        suggestions.forEach(suggestion => {
            const item = document.createElement('div');
            item.textContent = suggestion;
            item.style.cssText = `
                padding: 12px 16px;
                cursor: pointer;
                color: #374151;
                border-bottom: 1px solid rgba(0,0,0,0.1);
                transition: background 0.2s;
            `;
            
            item.addEventListener('mouseenter', () => {
                item.style.background = 'rgba(99, 102, 241, 0.1)';
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.background = 'transparent';
            });
            
            item.addEventListener('click', () => {
                input.value = suggestion;
                suggestionDiv.remove();
                this.updatePricing();
            });
            
            suggestionDiv.appendChild(item);
        });

        input.parentNode.style.position = 'relative';
        input.parentNode.appendChild(suggestionDiv);

        // Auto-hide suggestions
        setTimeout(() => {
            if (suggestionDiv.parentNode) {
                suggestionDiv.remove();
            }
        }, 5000);
    }

    updatePricing() {
        const pickupValue = document.getElementById('pickup-location').value;
        const destinationValue = document.getElementById('destination').value;
        
        if (pickupValue && destinationValue) {
            // Calculate distance if we have coordinates
            let distance = 5; // Default distance in km
            
            if (this.pickupLocation && this.destinationLocation) {
                distance = this.calculateDistance(
                    this.pickupLocation.lat, this.pickupLocation.lng,
                    this.destinationLocation.lat, this.destinationLocation.lng
                );
            }
            
            // Price calculation based on distance
            const basePrices = {
                standard: 35,
                premium: 52,
                luxury: 89
            };

            const pricePerKm = {
                standard: 15,
                premium: 22,
                luxury: 35
            };
            
            const rideTypes = document.querySelectorAll('.ride-type');
            rideTypes.forEach(type => {
                const rideType = type.getAttribute('data-type');
                const newPrice = Math.round(basePrices[rideType] + (distance * pricePerKm[rideType]));
                const priceElement = type.querySelector('.ride-price');
                const timeElement = type.querySelector('.ride-time');
                
                // Check if elements exist before accessing their properties
                if (priceElement && timeElement) {
                    // Animate price change
                    priceElement.style.transform = 'scale(1.1)';
                    priceElement.style.color = '#10B981';
                    
                    // Update estimated time based on distance
                    const estimatedTime = Math.max(3, Math.round(distance * 2.5));
                    
                    setTimeout(() => {
                        priceElement.textContent = `₹${newPrice}`;
                        timeElement.textContent = `${estimatedTime} min away`;
                        priceElement.style.transform = 'scale(1)';
                    }, 300);
                }
            });
        }
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371; // Radius of the Earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLng = this.deg2rad(lng2 - lng1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
            Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c; // Distance in km
        return distance;
    }

    deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    async bookRide() {
        const pickupInput = document.getElementById('pickup-location');
        const destinationInput = document.getElementById('destination');
        
        if (!this.pickupLocation || !this.destinationLocation) {
            this.showNotification('Please enter pickup and destination locations', 'warning');
            return;
        }

        const bookButton = document.querySelector('.book-ride-btn');
        const buttonLoader = bookButton.querySelector('.button-loader');
        
        // Show loading state
        bookButton.disabled = true;
        bookButton.querySelector('.btn-text').textContent = 'Booking...';
        buttonLoader.classList.remove('hidden');
        
        // Simulate booking process
        await this.simulateBookingProcess();
        
        // Reset button
        bookButton.disabled = false;
        buttonLoader.classList.add('hidden');
        
        // Show ride status modal
        this.showRideStatus();
    }

    async simulateBookingProcess() {
        return new Promise(resolve => {
            setTimeout(resolve, 2000);
        });
    }

    showRideStatus() {
        const modal = document.getElementById('ride-status-modal');
        modal.classList.add('active');
        
        // Start ride simulation
        this.startRideSimulation();
    }

    closeRideStatus() {
        const modal = document.getElementById('ride-status-modal');
        modal.classList.remove('active');
        
        // Reset ride status
        this.rideStatus = null;
        this.resetRideProgress();
    }

    async startRideSimulation() {
        const stages = [
            { step: 'finding', title: 'Finding your driver...', duration: 3000 },
            { step: 'arriving', title: 'Driver is on the way', duration: 5000 },
            { step: 'pickup', title: 'Driver has arrived', duration: 3000 },
            { step: 'destination', title: 'On your way to destination', duration: 8000 }
        ];

        for (let i = 0; i < stages.length; i++) {
            const stage = stages[i];
            
            // Update status
            this.updateRideStatus(stage.step, stage.title);
            
            if (i === 1) {
                // Show driver info when driver is found
                this.showDriverInfo();
            }
            
            // Wait for stage duration
            await new Promise(resolve => setTimeout(resolve, stage.duration));
        }

        // Ride completed
        this.completeRide();
    }

    updateRideStatus(step, title) {
        const statusTitle = document.getElementById('status-title');
        const steps = document.querySelectorAll('.step');
        
        statusTitle.textContent = title;
        
        // Update progress
        steps.forEach(stepEl => {
            stepEl.classList.remove('active');
        });
        
        const currentStep = document.getElementById(`step-${step}`);
        if (currentStep) {
            currentStep.classList.add('active');
        }

        // Update ETA
        this.updateETA(step);
    }

    updateETA(step) {
        const etaElement = document.getElementById('eta-time');
        const etaMessages = {
            finding: 'Searching for nearby drivers...',
            arriving: 'Estimated arrival: 4 minutes',
            pickup: 'Driver has arrived at pickup location',
            destination: 'Estimated time to destination: 12 minutes'
        };
        
        etaElement.textContent = etaMessages[step] || 'Calculating...';
    }

    showDriverInfo() {
        const driverInfo = document.getElementById('driver-info');
        driverInfo.classList.remove('hidden');
        driverInfo.classList.add('bounce-in');
        
        // Simulate driver data
        this.driverData = {
            name: 'Rajesh Kumar',
            rating: 4.9,
            car: 'Maruti Swift',
            plate: 'DL 01 AB 1234',
            photo: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
        };
    }

    completeRide() {
        const statusTitle = document.getElementById('status-title');
        statusTitle.textContent = 'Ride completed! Thank you for choosing Aura.';
        
        // Update ride actions for completion
        const rideActions = document.querySelector('.ride-actions');
        rideActions.innerHTML = '';
        
        // Create Book Another Ride button
        const bookButton = document.createElement('button');
        bookButton.className = 'contact-btn';
        bookButton.innerHTML = `
            <i class="fas fa-plus"></i>
            Book Another Ride
        `;
        bookButton.addEventListener('click', () => this.bookAnotherRide());
        
        // Create View History button
        const historyButton = document.createElement('button');
        historyButton.className = 'message-btn';
        historyButton.innerHTML = `
            <i class="fas fa-history"></i>
            View History
        `;
        historyButton.addEventListener('click', () => this.viewRideHistory());
        
        // Append buttons to rideActions
        rideActions.appendChild(bookButton);
        rideActions.appendChild(historyButton);
        
        // Show completion message
        const etaElement = document.getElementById('eta-time');
        etaElement.innerHTML = `
            <div style="color: #10B981; font-weight: 600;">
                ✅ Ride completed successfully!<br>
                <small style="color: #6B7280;">Rate your experience and book another ride</small>
            </div>
        `;
        
        // Add ride to history
        this.addRideToHistory();
    }

    resetRideProgress() {
        const steps = document.querySelectorAll('.step');
        steps.forEach(step => {
            step.classList.remove('active');
        });
        
        document.getElementById('step-finding').classList.add('active');
        
        const driverInfo = document.getElementById('driver-info');
        driverInfo.classList.add('hidden');
        
        const rideActions = document.querySelector('.ride-actions');
        rideActions.style.display = 'flex';
    }

    cancelRide() {
        if (confirm('Are you sure you want to cancel this ride?')) {
            // Update modal for cancellation
            const statusTitle = document.getElementById('status-title');
            statusTitle.textContent = 'Ride cancelled';
            
            // Update ride actions for cancellation
            const rideActions = document.querySelector('.ride-actions');
            rideActions.innerHTML = '';
            
            // Create Book New Ride button
            const bookButton = document.createElement('button');
            bookButton.className = 'contact-btn';
            bookButton.innerHTML = `
                <i class="fas fa-plus"></i>
                Book New Ride
            `;
            bookButton.addEventListener('click', () => this.bookAnotherRide());
            
            // Create Close button
            const closeButton = document.createElement('button');
            closeButton.className = 'message-btn';
            closeButton.innerHTML = `
                <i class="fas fa-times"></i>
                Close
            `;
            closeButton.addEventListener('click', () => this.closeRideStatus());
            
            // Append buttons to rideActions
            rideActions.appendChild(bookButton);
            rideActions.appendChild(closeButton);
            
            // Show cancellation message
            const etaElement = document.getElementById('eta-time');
            etaElement.innerHTML = `
                <div style="color: #F59E0B; font-weight: 600;">
                    ⚠️ Ride has been cancelled<br>
                    <small style="color: #6B7280;">No charges applied. You can book a new ride anytime.</small>
                </div>
            `;
            
            // Hide driver info
            const driverInfo = document.getElementById('driver-info');
            driverInfo.classList.add('hidden');
            
            // Reset progress
            this.resetRideProgress();
            
            this.showNotification('Ride cancelled successfully', 'info');
        }
    }

    bookAnotherRide() {
        // Close the ride status modal
        this.closeRideStatus();
        
        // Navigate to booking page
        this.showPage('booking');
        
        // Reset booking form
        this.resetBookingForm();
        
        // Show success message
        this.showNotification('Ready to book your next ride!', 'success');
    }

    resetBookingForm() {
        // Clear location inputs
        const pickupInput = document.getElementById('pickup-location');
        const destinationInput = document.getElementById('destination');
        
        if (pickupInput) pickupInput.value = '';
        if (destinationInput) destinationInput.value = '';
        
        // Clear map markers
        if (this.pickupMarker) {
            this.map.removeLayer(this.pickupMarker);
            this.pickupMarker = null;
        }
        
        if (this.destinationMarker) {
            this.map.removeLayer(this.destinationMarker);
            this.destinationMarker = null;
        }
        
        if (this.routeLine) {
            this.map.removeLayer(this.routeLine);
            this.routeLine = null;
        }
        
        // Reset location data
        this.pickupLocation = null;
        this.destinationLocation = null;
        
        // Reset ride type to standard
        const rideTypes = document.querySelectorAll('.ride-type');
        rideTypes.forEach(type => {
            type.classList.remove('active');
        });
        
        const standardRide = document.querySelector('.ride-type[data-type="standard"]');
        if (standardRide) {
            standardRide.classList.add('active');
            this.selectedRideType = 'standard';
        }
        
        // Reset book button
        const bookButton = document.querySelector('.book-ride-btn');
        if (bookButton) {
            bookButton.disabled = false;
            bookButton.innerHTML = `
                Book Aura Standard
                <div class="button-loader hidden">
                    <div class="spinner"></div>
                </div>
            `;
        }
        
        // Reset map mode to pickup
        this.setMapMode('pickup');
    }

    viewRideHistory() {
        // Close the ride status modal
        this.closeRideStatus();
        
        // Navigate to history page
        this.showPage('history');
        
        this.showNotification('Viewing your ride history', 'info');
    }

    addRideToHistory() {
        if (!this.pickupLocation || !this.destinationLocation) return;
        
        // Create ride record
        const ride = {
            id: Date.now(),
            date: new Date().toLocaleString('en-IN'),
            pickup: this.pickupLocation.address,
            destination: this.destinationLocation.address,
            rideType: this.selectedRideType,
            price: this.calculateRidePrice(),
            status: 'completed'
        };
        
        // Get existing history
        let rideHistory = JSON.parse(localStorage.getItem('auraRideHistory') || '[]');
        
        // Add new ride to beginning of array
        rideHistory.unshift(ride);
        
        // Keep only last 20 rides
        rideHistory = rideHistory.slice(0, 20);
        
        // Save to localStorage
        localStorage.setItem('auraRideHistory', JSON.stringify(rideHistory));
        
        // Update user stats
        if (this.currentUser) {
            this.currentUser.totalRides = (this.currentUser.totalRides || 0) + 1;
            this.currentUser.totalSpent = (this.currentUser.totalSpent || 0) + ride.price;
            localStorage.setItem('auraUser', JSON.stringify(this.currentUser));
            this.updateProfileInfo();
        }
    }

    calculateRidePrice() {
        if (!this.pickupLocation || !this.destinationLocation) return 125;
        
        const distance = this.calculateDistance(
            this.pickupLocation.lat, this.pickupLocation.lng,
            this.destinationLocation.lat, this.destinationLocation.lng
        );
        
        const basePrices = {
            standard: 35,
            premium: 52,
            luxury: 89
        };

        const pricePerKm = {
            standard: 15,
            premium: 22,
            luxury: 35
        };
        
        return Math.round(basePrices[this.selectedRideType] + (distance * pricePerKm[this.selectedRideType]));
    }
    animateHistoryItems() {
        const historyItems = document.querySelectorAll('.history-item');
        historyItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('slide-up');
            }, index * 100);
        });
    }

    animateProfileElements() {
        const profileElements = document.querySelectorAll('.profile-header, .profile-stats, .menu-item');
        profileElements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('fade-in');
            }, index * 100);
        });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 90px;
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
    window.auraApp.sendOTP();
}

function resendOTP() {
    window.auraApp.resendOTP();
}

function verifyOTP() {
    window.auraApp.verifyOTP();
}

function showPage(pageId) {
    window.auraApp.showPage(pageId);
}

function swapLocations() {
    window.auraApp.swapLocations();
}

function bookRide() {
    window.auraApp.bookRide();
}

function closeRideStatus() {
    window.auraApp.closeRideStatus();
}

function cancelRide() {
    window.auraApp.cancelRide();
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.auraApp = new AuraApp();
});

// Additional utility functions for enhanced UX
document.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = 'none';
    }
});

// Handle window resize for responsive animations
window.addEventListener('resize', () => {
    // Recalculate animation positions if needed
    if (window.innerWidth <= 768) {
        // Mobile adjustments
        const carAnimation = document.querySelector('.car-animation');
        if (carAnimation) {
            carAnimation.style.width = '250px';
            carAnimation.style.height = '120px';
        }
    }
});

// Preload images for better performance
const imageUrls = [
    'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop',
    'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=200&h=200&fit=crop'
];

function preloadImages() {
    imageUrls.forEach(url => {
        const img = new Image();
        img.src = url;
    });
}

// Start preloading when the app loads
window.addEventListener('load', preloadImages);