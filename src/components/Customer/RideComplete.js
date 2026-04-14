import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const RideComplete = () => {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitRating = async () => {
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    try {
      await api.post('/customer/rate-ride', {
        ride_id: localStorage.getItem('lastRideId'),
        rating,
        comment
      });
      setSubmitted(true);
      setTimeout(() => {
        navigate('/customer/home');
      }, 2000);
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Failed to submit rating');
    }
  };

  if (submitted) {
    return (
      <div style={styles.container}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Thank You!</h2>
          <p style={styles.successText}>Your feedback has been submitted</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>CABevo</h1>
      </header>

      <main style={styles.main}>
        <div style={styles.card}>
          <div style={styles.icon}>🎉</div>
          <h2 style={styles.title}>Ride Completed!</h2>
          <p style={styles.subtitle}>How was your ride?</p>

          <div style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                style={{
                  ...styles.starButton,
                  color: star <= rating ? '#FFA000' : '#ddd'
                }}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Leave a comment (optional)"
            style={styles.textarea}
          />

          <button onClick={handleSubmitRating} style={styles.submitButton}>
            Submit Rating
          </button>

          <button onClick={() => navigate('/customer/home')} style={styles.skipButton}>
            Skip
          </button>
        </div>
      </main>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: '20px 30px',
    backgroundColor: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  logo: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#FF6B35',
    margin: 0
  },
  main: {
    width: '100%',
    maxWidth: '400px'
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '40px 30px',
    textAlign: 'center',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
  },
  icon: {
    fontSize: '64px',
    marginBottom: '20px'
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px'
  },
  subtitle: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '30px'
  },
  ratingContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '30px'
  },
  starButton: {
    fontSize: '40px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  textarea: {
    width: '100%',
    minHeight: '80px',
    padding: '12px',
    border: '1px solid #ddd',
    borderRadius: '10px',
    fontSize: '14px',
    resize: 'vertical',
    marginBottom: '20px',
    boxSizing: 'border-box',
    fontFamily: 'inherit'
  },
  submitButton: {
    width: '100%',
    padding: '15px',
    border: 'none',
    backgroundColor: '#FF6B35',
    color: 'white',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginBottom: '10px'
  },
  skipButton: {
    width: '100%',
    padding: '12px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#888',
    borderRadius: '10px',
    fontSize: '14px',
    cursor: 'pointer'
  },
  successCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '60px 40px',
    textAlign: 'center',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
  },
  successIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#4CAF50',
    color: 'white',
    fontSize: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 20px'
  },
  successTitle: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '10px'
  },
  successText: {
    fontSize: '16px',
    color: '#666'
  }
};

export default RideComplete;
