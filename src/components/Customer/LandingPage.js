import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBookRide = () => {
    if (user) {
      navigate('/customer/home');
    } else {
      navigate('/login');
    }
  };

  const handleVehicleClick = (vehicleType) => {
    if (user) {
      navigate('/customer/home', { state: { vehicleType } });
    } else {
      navigate('/login');
    }
  };

  const handleFooterClick = (page) => {
    if (user) {
      navigate('/customer/profile');
    } else {
      navigate('/login');
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo</h1>
        <nav style={styles.nav}>
          <button onClick={() => navigate('/login')} style={styles.navButton}>Login</button>
          <button onClick={() => navigate('/signup')} style={styles.navButtonPrimary}>Sign Up</button>
        </nav>
      </header>

      <main style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Your Ride, Your Way</h1>
          <p style={styles.heroSubtitle}>
            Fast, safe, and affordable rides at your fingertips. 
            Book a ride in seconds with CABevo.
          </p>
          <button onClick={handleBookRide} style={styles.ctaButton}>
            Book a Ride
          </button>
        </div>
        <div style={styles.heroImage}>
          <div style={styles.mapPreview}>
            <div style={styles.mapPlaceholder}>Map Preview</div>
          </div>
        </div>
      </main>

      <section style={styles.features}>
        <div style={styles.feature}>
          <h3>🚗 Quick Booking</h3>
          <p>Book a ride in under 60 seconds</p>
        </div>
        <div style={styles.feature}>
          <h3>📍 Live Tracking</h3>
          <p>Track your driver in real-time</p>
        </div>
        <div style={styles.feature}>
          <h3>💳 Easy Payments</h3>
          <p>Cash, UPI, or Card - your choice</p>
        </div>
        <div style={styles.feature}>
          <h3>⭐ Rated Drivers</h3>
          <p>Professional and verified drivers</p>
        </div>
      </section>

      <section style={styles.vehicleTypes}>
        <h2 style={styles.sectionTitle}>Choose Your Ride</h2>
        <div style={styles.vehicleGrid}>
          <div style={styles.vehicleCard} onClick={() => handleVehicleClick('bike')}>
            <h3>🏍️ Bike</h3>
            <p>Quick and affordable</p>
            <p style={styles.vehiclePrice}>Base: ₹20 | ₹8/km</p>
          </div>
          <div style={styles.vehicleCard} onClick={() => handleVehicleClick('auto')}>
            <h3>🛺 Auto</h3>
            <p>Perfect for short trips</p>
            <p style={styles.vehiclePrice}>Base: ₹30 | ₹12/km</p>
          </div>
          <div style={styles.vehicleCard} onClick={() => handleVehicleClick('mini')}>
            <h3>🚗 Mini</h3>
            <p>Comfortable hatchback</p>
            <p style={styles.vehiclePrice}>Base: ₹50 | ₹15/km</p>
          </div>
          <div style={styles.vehicleCard} onClick={() => handleVehicleClick('sedan')}>
            <h3>🚙 Sedan</h3>
            <p>Premium comfort</p>
            <p style={styles.vehiclePrice}>Base: ₹70 | ₹18/km</p>
          </div>
          <div style={styles.vehicleCard} onClick={() => handleVehicleClick('suv')}>
            <h3>🚙 SUV</h3>
            <p>Spacious for groups</p>
            <p style={styles.vehiclePrice}>Base: ₹100 | ₹25/km</p>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div>
            <h3>CABevo</h3>
            <p>Your trusted ride partner</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <p style={styles.footerLink} onClick={() => handleFooterClick('about')}>About Us</p>
            <p style={styles.footerLink} onClick={() => handleFooterClick('careers')}>Careers</p>
            <p style={styles.footerLink} onClick={() => handleFooterClick('blog')}>Blog</p>
          </div>
          <div>
            <h4>Support</h4>
            <p style={styles.footerLink} onClick={() => handleFooterClick('help')}>Help Center</p>
            <p style={styles.footerLink} onClick={() => handleFooterClick('contact')}>Contact Us</p>
            <p style={styles.footerLink} onClick={() => handleFooterClick('faq')}>FAQs</p>
          </div>
          <div>
            <h4>Legal</h4>
            <p style={styles.footerLink} onClick={() => handleFooterClick('terms')}>Terms of Service</p>
            <p style={styles.footerLink} onClick={() => handleFooterClick('privacy')}>Privacy Policy</p>
          </div>
        </div>
        <p style={styles.footerBottom}>© 2024 CABevo. All rights reserved.</p>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f5f5f5'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '20px 40px',
    backgroundColor: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  logo: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#FF6B35',
    margin: 0
  },
  nav: {
    display: 'flex',
    gap: '15px'
  },
  navButton: {
    padding: '10px 20px',
    border: '2px solid #FF6B35',
    backgroundColor: 'transparent',
    color: '#FF6B35',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  navButtonPrimary: {
    padding: '10px 20px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600'
  },
  hero: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '80px 40px',
    backgroundColor: 'white'
  },
  heroContent: {
    flex: 1,
    maxWidth: '500px'
  },
  heroTitle: {
    fontSize: '48px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '20px'
  },
  heroSubtitle: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '30px',
    lineHeight: '1.6'
  },
  ctaButton: {
    padding: '15px 40px',
    fontSize: '18px',
    fontWeight: 'bold',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  heroImage: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center'
  },
  mapPreview: {
    width: '500px',
    height: '350px',
    backgroundColor: '#e0e0e0',
    borderRadius: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  mapPlaceholder: {
    fontSize: '20px',
    color: '#888'
  },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '30px',
    padding: '60px 40px',
    backgroundColor: 'white'
  },
  feature: {
    textAlign: 'center',
    padding: '30px',
    backgroundColor: '#f9f9f9',
    borderRadius: '10px'
  },
  vehicleTypes: {
    padding: '60px 40px',
    backgroundColor: '#f5f5f5'
  },
  sectionTitle: {
    textAlign: 'center',
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '40px'
  },
  vehicleGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  vehicleCard: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '10px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s'
  },
  vehiclePrice: {
    color: '#FF6B35',
    fontWeight: 'bold',
    marginTop: '10px'
  },
  footerLink: {
    cursor: 'pointer',
    transition: 'color 0.2s',
    marginBottom: '8px'
  },
  footerLinkHover: {
    color: '#FF6B35'
  },
  footer: {
    backgroundColor: '#333',
    color: 'white',
    padding: '60px 40px 20px'
  },
  footerContent: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '30px',
    marginBottom: '40px'
  },
  footerBottom: {
    textAlign: 'center',
    paddingTop: '20px',
    borderTop: '1px solid #555',
    margin: 0
  }
};

export default LandingPage;
