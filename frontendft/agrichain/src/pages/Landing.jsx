import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Card from '../components/Card';
import '../App.css';

const Landing = () => {
  const navigate = useNavigate();
  const farmBg = "https://images.pexels.com/photos/29294543/pexels-photo-29294543.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1";

  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState({});

  // Scroll tracking for parallax and animations
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);

      // Check which sections are visible
      const sections = ['stats', 'how-it-works', 'testimonials', 'faq'];
      const newVisible = {};

      sections.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          newVisible[id] = rect.top < window.innerHeight * 0.75;
        }
      });

      setIsVisible(newVisible);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Animated counter hook
  const useCounter = (end, duration = 2000, isVisible = true) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      if (!isVisible) return;

      let startTime;
      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        setCount(Math.floor(progress * end));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, [end, duration, isVisible]);

    return count;
  };

  const farmersCount = useCounter(500, 2000, isVisible.stats);
  const ordersCount = useCounter(1200, 2000, isVisible.stats);
  const warehousesCount = useCounter(150, 2000, isVisible.stats);

  return (
    <div className="landing-page">
      {/* Hero Section with Parallax */}
      <div
        className="hero-section"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${farmBg})`,
          minHeight: '100vh',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          position: 'relative',
          transform: `translateY(${scrollY * 0.5}px)`,
        }}
      >
        <Navbar />

        <div className="hero-content" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 100px)',
          padding: '2rem',
        }}>
          <Card
            className="glass-strong animate-fade-in"
            style={{
              maxWidth: '700px',
              padding: 'var(--space-2xl)',
              transform: `translateY(${scrollY * -0.2}px)`,
            }}
          >
            <div className="subtitle" style={{
              fontSize: 'var(--font-size-sm)',
              letterSpacing: '3px',
              marginBottom: 'var(--space-md)',
              opacity: 0.9,
              textTransform: 'uppercase',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--primary-300)',
              animation: 'slideInDown 0.8s ease-out',
            }}>
              Welcome to AgriChain
            </div>

            <h1 style={{
              fontSize: 'clamp(2rem, 5vw, 3.5rem)',
              lineHeight: 1.2,
              fontWeight: 'var(--font-weight-bold)',
              marginBottom: 'var(--space-lg)',
              background: 'linear-gradient(135deg, #fff, var(--primary-200))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              animation: 'slideInUp 0.8s ease-out 0.2s both',
            }}>
              Connecting Farmers, Buyers & Warehouses
            </h1>

            <p style={{
              fontSize: 'var(--font-size-lg)',
              lineHeight: 1.8,
              marginBottom: 'var(--space-xl)',
              color: 'var(--text-secondary)',
              animation: 'slideInUp 0.8s ease-out 0.4s both',
            }}>
              A modern agricultural marketplace platform that brings together farmers, buyers, and warehouse owners for seamless produce trading and storage solutions.
            </p>

            <div style={{
              display: 'flex',
              gap: 'var(--space-md)',
              flexWrap: 'wrap',
              animation: 'slideInUp 0.8s ease-out 0.6s both',
            }}>
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/login')}
                className="hover-glow"
              >
                Get Started →
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Learn More
              </Button>
            </div>
          </Card>
        </div>

        {/* Scroll Indicator */}
        <div style={{
          position: 'absolute',
          bottom: '2rem',
          left: '50%',
          transform: 'translateX(-50%)',
          animation: 'bounce 2s infinite',
          opacity: scrollY > 100 ? 0 : 1,
          transition: 'opacity 0.3s',
        }}>
          <div style={{
            width: '30px',
            height: '50px',
            border: '2px solid rgba(255, 255, 255, 0.5)',
            borderRadius: '20px',
            position: 'relative',
          }}>
            <div style={{
              width: '6px',
              height: '10px',
              background: 'white',
              borderRadius: '3px',
              position: 'absolute',
              top: '8px',
              left: '50%',
              transform: 'translateX(-50%)',
              animation: 'scroll 1.5s infinite',
            }} />
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div
        id="stats"
        className={`stats-section ${isVisible.stats ? 'visible' : ''}`}
        style={{
          padding: 'var(--space-3xl) var(--space-lg)',
          background: 'linear-gradient(180deg, rgba(16, 24, 32, 0.95), rgba(16, 24, 32, 0.98))',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            marginBottom: 'var(--space-2xl)',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
          }}>
            Trusted by the Agricultural Community
          </h2>

          <div className="grid grid-cols-3" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-3xl)' }}>
            <Card className="glass text-center animate-scale-in">
              <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🌾</div>
              <div style={{
                fontSize: 'var(--font-size-4xl)',
                fontWeight: 'var(--font-weight-bold)',
                color: 'var(--primary-400)',
                marginBottom: 'var(--space-sm)',
              }}>
                {farmersCount}+
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)' }}>
                Active Farmers
              </div>
            </Card>

            <Card className="glass text-center animate-scale-in" style={{ animationDelay: '100ms' }}>
              <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>📦</div>
              <div style={{
                fontSize: 'var(--font-size-4xl)',
                fontWeight: 'var(--font-weight-bold)',
                color: 'var(--accent)',
                marginBottom: 'var(--space-sm)',
              }}>
                {ordersCount}+
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)' }}>
                Orders Completed
              </div>
            </Card>

            <Card className="glass text-center animate-scale-in" style={{ animationDelay: '200ms' }}>
              <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🏭</div>
              <div style={{
                fontSize: 'var(--font-size-4xl)',
                fontWeight: 'var(--font-weight-bold)',
                color: 'var(--primary-400)',
                marginBottom: 'var(--space-sm)',
              }}>
                {warehousesCount}+
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-size-lg)' }}>
                Warehouses
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div
        id="features"
        style={{
          padding: 'var(--space-3xl) var(--space-lg)',
          background: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            marginBottom: 'var(--space-md)',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
          }}>
            Platform Features
          </h2>
          <p style={{
            textAlign: 'center',
            marginBottom: 'var(--space-2xl)',
            fontSize: 'var(--font-size-lg)',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto var(--space-2xl)',
          }}>
            Everything you need to streamline agricultural trading and storage
          </p>

          <div className="grid grid-cols-3" style={{ gap: 'var(--space-xl)' }}>
            <Card className="glass animate-slide-in-left hover-lift">
              <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-md)' }}>🌾</div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-sm)', fontWeight: 'var(--font-weight-bold)' }}>
                For Farmers
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                List your produce, manage inventory, and connect directly with buyers. Get fair market prices automatically.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', paddingLeft: 'var(--space-lg)' }}>
                <li>Easy listing management</li>
                <li>Real-time market prices</li>
                <li>Direct buyer connections</li>
              </ul>
            </Card>

            <Card className="glass animate-scale-in hover-lift" style={{ animationDelay: '100ms' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-md)' }}>🛒</div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-sm)', fontWeight: 'var(--font-weight-bold)' }}>
                For Buyers
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Browse fresh produce from local farmers, place orders, and track deliveries all in one place.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', paddingLeft: 'var(--space-lg)' }}>
                <li>Wide produce selection</li>
                <li>Transparent pricing</li>
                <li>Order tracking</li>
              </ul>
            </Card>

            <Card className="glass animate-slide-in-right hover-lift" style={{ animationDelay: '200ms' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 'var(--space-md)' }}>🏭</div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-sm)', fontWeight: 'var(--font-weight-bold)' }}>
                For Warehouses
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Offer storage solutions, manage bookings, and maximize warehouse utilization efficiently.
              </p>
              <ul style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', paddingLeft: 'var(--space-lg)' }}>
                <li>Booking management</li>
                <li>Capacity optimization</li>
                <li>Cold storage options</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div
        id="how-it-works"
        className={`how-it-works-section ${isVisible['how-it-works'] ? 'visible' : ''}`}
        style={{
          padding: 'var(--space-3xl) var(--space-lg)',
          background: 'linear-gradient(180deg, rgba(16, 24, 32, 0.98), rgba(16, 24, 32, 0.95))',
        }}
      >
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            marginBottom: 'var(--space-md)',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
          }}>
            How It Works
          </h2>
          <p style={{
            textAlign: 'center',
            marginBottom: 'var(--space-2xl)',
            fontSize: 'var(--font-size-lg)',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto var(--space-2xl)',
          }}>
            Get started in three simple steps
          </p>

          <div className="grid grid-cols-3" style={{ gap: 'var(--space-xl)' }}>
            {[
              { num: '01', title: 'Sign Up', desc: 'Create your account as a Farmer, Buyer, or Warehouse Owner', icon: '👤' },
              { num: '02', title: 'Connect', desc: 'Browse listings, post produce, or offer storage solutions', icon: '🔗' },
              { num: '03', title: 'Trade', desc: 'Complete transactions securely and track your orders', icon: '✅' },
            ].map((step, index) => (
              <div
                key={index}
                className="timeline-step"
                style={{
                  position: 'relative',
                  animation: `slideInUp 0.6s ease-out ${index * 0.2}s both`,
                }}
              >
                <Card className="glass hover-lift" style={{ height: '100%' }}>
                  <div style={{
                    fontSize: 'var(--font-size-4xl)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--primary-400)',
                    marginBottom: 'var(--space-md)',
                    opacity: 0.3,
                  }}>
                    {step.num}
                  </div>
                  <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>{step.icon}</div>
                  <h3 style={{
                    fontSize: 'var(--font-size-xl)',
                    marginBottom: 'var(--space-sm)',
                    fontWeight: 'var(--font-weight-bold)',
                  }}>
                    {step.title}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </Card>
                {index < 2 && (
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    right: '-2rem',
                    transform: 'translateY(-50%)',
                    fontSize: '2rem',
                    color: 'var(--primary-400)',
                    opacity: 0.5,
                  }}>
                    →
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div
        id="testimonials"
        className={`testimonials-section ${isVisible.testimonials ? 'visible' : ''}`}
        style={{
          padding: 'var(--space-3xl) var(--space-lg)',
          background: 'rgba(0, 0, 0, 0.3)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div className="container">
          <h2 style={{
            textAlign: 'center',
            marginBottom: 'var(--space-2xl)',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
          }}>
            What Our Users Say
          </h2>

          <div className="grid grid-cols-3" style={{ gap: 'var(--space-xl)' }}>
            {[
              { name: 'Rajesh Kumar', role: 'Farmer, Punjab', quote: 'AgriChain helped me connect directly with buyers and get better prices for my produce. The platform is easy to use!', rating: 5 },
              { name: 'Priya Sharma', role: 'Buyer, Delhi', quote: 'I love how I can browse fresh produce from local farmers and track my orders. Quality is always guaranteed!', rating: 5 },
              { name: 'Amit Patel', role: 'Warehouse Owner, Gujarat', quote: 'Managing my warehouse bookings has never been easier. The platform helps me maximize utilization efficiently.', rating: 5 },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="glass hover-lift"
                style={{
                  animation: `slideInUp 0.6s ease-out ${index * 0.15}s both`,
                }}
              >
                <div style={{ marginBottom: 'var(--space-md)' }}>
                  {'⭐'.repeat(testimonial.rating)}
                </div>
                <p style={{
                  fontSize: 'var(--font-size-base)',
                  lineHeight: 1.6,
                  color: 'var(--text-secondary)',
                  marginBottom: 'var(--space-lg)',
                  fontStyle: 'italic',
                }}>
                  "{testimonial.quote}"
                </p>
                <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: 'var(--space-md)' }}>
                  <div style={{ fontWeight: 'var(--font-weight-semibold)', marginBottom: 'var(--space-xs)' }}>
                    {testimonial.name}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)' }}>
                    {testimonial.role}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div
        id="faq"
        className={`faq-section ${isVisible.faq ? 'visible' : ''}`}
        style={{
          padding: 'var(--space-3xl) var(--space-lg)',
          background: 'linear-gradient(180deg, rgba(16, 24, 32, 0.95), rgba(16, 24, 32, 1))',
        }}
      >
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{
            textAlign: 'center',
            marginBottom: 'var(--space-2xl)',
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
          }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            {[
              { q: 'How do I get started?', a: 'Simply click "Get Started" and choose your role (Farmer, Buyer, or Warehouse Owner). Create your account and start trading!' },
              { q: 'Is AgriChain free to use?', a: 'Yes! AgriChain is completely free for all users. We believe in empowering the agricultural community.' },
              { q: 'How are prices determined?', a: 'Prices are based on current market rates and can be negotiated directly between farmers and buyers.' },
              { q: 'Can I track my orders?', a: 'Absolutely! All orders can be tracked in real-time through your dashboard with status updates.' },
              { q: 'What payment methods are supported?', a: 'We support various payment methods including bank transfers, UPI, and cash on delivery.' },
            ].map((faq, index) => (
              <FAQItem key={index} question={faq.q} answer={faq.a} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div style={{
        padding: 'var(--space-3xl) var(--space-lg)',
        background: 'linear-gradient(135deg, var(--primary-600), var(--primary-500))',
        textAlign: 'center',
      }}>
        <div className="container" style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h2 style={{
            fontSize: 'var(--font-size-3xl)',
            fontWeight: 'var(--font-weight-bold)',
            marginBottom: 'var(--space-md)',
          }}>
            Ready to Transform Your Agricultural Business?
          </h2>
          <p style={{
            fontSize: 'var(--font-size-lg)',
            marginBottom: 'var(--space-xl)',
            opacity: 0.9,
          }}>
            Join thousands of farmers, buyers, and warehouse owners already using AgriChain
          </p>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/login')}
            style={{
              background: 'white',
              color: 'var(--primary-600)',
              fontSize: 'var(--font-size-lg)',
              padding: 'var(--space-md) var(--space-2xl)',
            }}
          >
            Get Started Now →
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        padding: 'var(--space-2xl) var(--space-lg)',
        background: 'rgba(0, 0, 0, 0.9)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div className="container">
          <div className="grid grid-cols-3" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
            <div>
              <h3 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-md)', color: 'var(--primary-400)' }}>
                AgriChain
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Connecting the agricultural community for seamless produce trading and storage solutions.
              </p>
            </div>
            <div>
              <h4 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-md)' }}>Quick Links</h4>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li style={{ marginBottom: 'var(--space-sm)' }}>
                  <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Features</a>
                </li>
                <li style={{ marginBottom: 'var(--space-sm)' }}>
                  <a href="#how-it-works" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>How It Works</a>
                </li>
                <li style={{ marginBottom: 'var(--space-sm)' }}>
                  <a href="#testimonials" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Testimonials</a>
                </li>
                <li style={{ marginBottom: 'var(--space-sm)' }}>
                  <a href="#faq" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>FAQ</a>
                </li>
              </ul>
            </div>
            <div>
              <h4 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-md)' }}>Contact</h4>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Email: support@agrichain.com
              </p>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Phone: +91 1800-AGRI-CHAIN
              </p>
            </div>
          </div>
          <div style={{
            textAlign: 'center',
            paddingTop: 'var(--space-lg)',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'var(--text-secondary)',
          }}>
            © 2026 AgriChain. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

// FAQ Accordion Component
const FAQItem = ({ question, answer, delay }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card
      className="glass"
      style={{
        cursor: 'pointer',
        transition: 'all 0.3s',
        animation: `slideInUp 0.6s ease-out ${delay}s both`,
      }}
      onClick={() => setIsOpen(!isOpen)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)' }}>
          {question}
        </h3>
        <span style={{
          fontSize: 'var(--font-size-xl)',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
          transition: 'transform 0.3s',
        }}>
          ▼
        </span>
      </div>
      <div style={{
        maxHeight: isOpen ? '200px' : '0',
        overflow: 'hidden',
        transition: 'max-height 0.3s ease-out',
      }}>
        <p style={{
          marginTop: 'var(--space-md)',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
        }}>
          {answer}
        </p>
      </div>
    </Card>
  );
};

export default Landing;