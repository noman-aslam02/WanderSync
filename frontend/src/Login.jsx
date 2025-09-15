import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const navigate = useNavigate();

  const toggleTab = (tab) => {
    setActiveTab(tab);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await response.json();
      if (response.ok) {
        console.log('User data:', data.user);
        localStorage.setItem("token", data.token);
        window.dispatchEvent(new Event('authChange'));
        toast.success('Login successful!');
        navigate('/');
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: registerName, email: registerEmail, password: registerPassword })
      });
      const data = await response.json();
      if (response.ok) {
        toast.success('Registration successful!');
        setActiveTab('login');
        setRegisterName('');
        setRegisterEmail('');
        setRegisterPassword('');
      } else {
        toast.error(data.error || 'Registration failed');
      }
    } catch (error) {
      toast.error('Error: ' + error.message);
    }
  };

  return (
    <section className="login-page section-space">
      <div className="container">
        <div className="row gutter-y-40 align-items-center">
          <div className="col-lg-6">
            <div className="login-page__thumb">
              <img src="assets/images/resources/login-1-1.jpg" alt="gotur image" />
            </div>
          </div>
          <div className="col-lg-6">
            <div
              className="login-page__content wow fadeInRight"
              data-wow-duration="1500ms"
              data-wow-delay="300ms"
            >
              <div
                className="login-page__content__bg"
                style={{ backgroundImage: 'url(assets/images/shapes/bg-login.png)' }}
              ></div>
              <div className="login-page__main-tab-box tabs-box">
                <div className="login-page__top">
                  <div className="login-page__top__left">
                    <h2 className="login-page__top__section-title">welcome</h2>
                    <p className="login-page__top__section-subtitle">sign in your account</p>
                  </div>
                  <div className="login-page__top__btn tab-buttons">
                    <button
                      data-tab="#login"
                      className={`tab-btn gotur-btn ${activeTab === 'login' ? 'active-btn' : ''}`}
                      onClick={() => toggleTab('login')}
                    >
                      log in
                    </button>
                    <button
                      data-tab="#register"
                      className={`tab-btn gotur-btn ${activeTab === 'register' ? 'active-btn' : ''}`}
                      onClick={() => toggleTab('register')}
                    >
                      register
                    </button>
                  </div>
                </div>
                <div className="tabs-content">
                  {activeTab === 'login' && (
                    <div className="tabs-content__item tab active-tab" id="login">
                      <form className="contact-form-validated form-one" onSubmit={handleLoginSubmit}>
                        <div className="login-page__group">
                          <div className="login-page__input-box">
                            <i className="icon-email"></i>
                            <input type="email" name="email" placeholder="your email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} style={{ paddingLeft: '40px' }} />
                          </div>
                          <div className="login-page__input-box">
                            <i className="icon-padlock"></i>
                            <input type="password" placeholder="password" className="login-page__password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                            <span className="toggle-password pass-field-icon fa fa-fw fa-eye-slash"></span>
                          </div>
                          <div className="login-page__input-box login-page__input-box--bottom">
                            <div className="login-page__input-box__inner">
                              <input id="remember-policy2" className="login-page__input-box__toggle" type="checkbox" />
                              <label className="remember-policy" htmlFor="remember-policy2">
                                remember me
                              </label>
                            </div>
                            <a href="login.html#" className="login-page__form__forgot">
                              forgot password?
                            </a>
                          </div>
                          <div className="login-page__input-box">
                            <div className="login-page__input-box__btn">
                              <button type="submit" className="gotur-btn">
                                log in
                              </button>
                            </div>
                          </div>
                        </div>
                      </form>
                      <p className="login-page__form__text">
                        don’t have an account?<a href="#" onClick={() => setActiveTab('register')}>register</a>
                      </p>
                    </div>
                  )}

                  {activeTab === 'register' && (
                    <div className="tabs-content__item tab active-tab" id="register">
                      <form className="contact-form-validated form-one" onSubmit={handleRegisterSubmit}>
                        <div className="login-page__group">
                          <div className="login-page__input-box">
                            <i className="icon-user"></i>
                            <input type="text" name="name" placeholder="your name" value={registerName} onChange={(e) => setRegisterName(e.target.value)} />
                          </div>

                          <div className="login-page__input-box">
                            <i className="icon-email"></i>
                            <input type="email" name="email" placeholder="your email" value={registerEmail} onChange={(e) => setRegisterEmail(e.target.value)} style={{ paddingLeft: '40px' }} />
                          </div>
                          <div className="login-page__input-box">
                            <i className="icon-padlock"></i>
                            <input type="password" placeholder="password" className="login-page__password" value={registerPassword} onChange={(e) => setRegisterPassword(e.target.value)} />
                            <span className="toggle-password pass-field-icon fa fa-fw fa-eye-slash"></span>
                          </div>
                          <div className="login-page__input-box login-page__input-box--bottom">
                            <div className="login-page__input-box__inner">
                              <input id="remember-policy" className="login-page__input-box__toggle" type="checkbox" />
                              <label className="remember-policy" htmlFor="remember-policy">
                                remember me
                              </label>
                            </div>
                            <a href="login.html#" className="login-page__form__forgot">
                              forgot password?
                            </a>
                          </div>
                          <div className="login-page__input-box">
                            <div className="login-page__input-box__btn">
                              <button type="submit" className="gotur-btn">
                                register
                              </button>
                            </div>
                          </div>
                        </div>
                      </form>
                      <p className="login-page__form__text">
                        don’t have an account?<a href="#" onClick={() => setActiveTab('login')}>log in</a>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
