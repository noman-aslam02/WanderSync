import React from 'react';

const CtaSection = () => {
  return (
    <section className="cta-five section-space">
      <div className="cta-five__inner">
        <div
          className="cta-five__bg wow fadeInUp"
          data-wow-duration="1500ms"
          data-wow-delay="300ms"
          style={{ backgroundImage: 'url(assets/images/backgrounds/cta-1-1.jpg)' }}
        ></div>
        <div className="container">
          <div className="row justify-content-between align-items-center">
            <div className="col-lg-6">
              <div
                className="cta-five__funfact wow fadeInLeft"
                data-wow-duration="1500ms"
                data-wow-delay="400ms"
              >
                <ul className="cta-five__funfact__list list-unstyled">
                  <li className="cta-five__funfact__item">
                    <div className="cta-five__funfact__icon">
                      <i className="icon-travel-and-tourism"></i>
                    </div>
                    <div className="cta-five__funfact__content count-box">
                      <h3 className="cta-five__funfact__count">
                        <span className="count-text" data-stop="30" data-speed="1500"></span>
                        <span>200+</span>
                      </h3>
                      <p className="cta-five__funfact__text">Tours success</p>
                    </div>
                  </li>
                  <li className="cta-five__funfact__item">
                    <div className="cta-five__funfact__icon">
                      <i className="icon-tourist"></i>
                    </div>
                    <div className="cta-five__funfact__content count-box">
                      <h3 className="cta-five__funfact__count">
                        <span className="count-text" data-stop="6500" data-speed="1500"></span>
                        <span>500+</span>
                      </h3>
                      <p className="cta-five__funfact__text">Happy Traveler</p>
                    </div>
                  </li>
                  <li className="cta-five__funfact__item">
                    <div className="cta-five__funfact__icon">
                      <i className="icon-trophy"></i>
                    </div>
                    <div className="cta-five__funfact__content count-box">
                      <h3 className="cta-five__funfact__count">
                        <span className="count-text" data-stop="6561" data-speed="1500"></span>
                        <span>10+</span>
                      </h3>
                      <p className="cta-five__funfact__text">Awards Winning</p>
                    </div>
                  </li>
                  <li className="cta-five__funfact__item">
                    <div className="cta-five__funfact__icon">
                      <i className="icon-quality"></i>
                    </div>
                    <div className="cta-five__funfact__content count-box">
                      <h3 className="cta-five__funfact__count">
                        <span className="count-text" data-stop="25" data-speed="1500"></span>
                        <span>5+</span>
                      </h3>
                      <p className="cta-five__funfact__text">Our Experience</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
            <div className="col-lg-6">
              <div
                className="cta-five__shape wow fadeInRight"
                data-wow-duration="1500ms"
                data-wow-delay="400ms"
              >
                <img src="assets/images/shapes/cta-1-1.png" alt="CTA Shape" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;
