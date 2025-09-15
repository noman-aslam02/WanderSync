import React from 'react';

const HeroSection = () => {
  return (
    <section className="main-slider-three" id="home">
      <div className="container">
        <div className="row justify-content-start">
          <div className="col-xxl-6 col-lg-12">
            <div className="main-slider-three__content">
              <h5 className="main-slider-three__sub-title main-three bw-split-in-left">Welcome to Gotur</h5>
              <h2 className="main-slider-three__title main-three bw-split-in-left">
                We Take Care <br /> Of Tour Trip
              </h2>
              <p className="main-slider-three__text main-three bw-split-in-down">
                Each destination here tells a story, I am already packing in my mind!
              </p>
              <div className="main-slider-three__button">
                <a href="javascript:void(0)" className="gotur-btn gotur-btn--primary">
                  Get Started <i className="icon-paper-plane"></i>
                </a>
              </div>
            </div>
          </div>
          <div className="col-xxl-6">
            <div className="main-slider-three__thumb">
              <img src="assets/images/resources/hero-man-1-1.png" alt="thumb image" />
            </div>
          </div>
        </div>
      </div>



      <div className="main-slider-three__element">
        <div className="main-slider-three__element__item">
          <img src="assets/images/shapes/hero-shapr-1-1.png" alt="element" />
        </div>
        <div className="main-slider-three__element__item-one">
          <img src="assets/images/shapes/hero-shapr-1-2.png" alt="element" />
        </div>
        <div className="main-slider-three__element__item-three">
          <img src="assets/images/shapes/hero-shapr-1-2-a.png" alt="element" />
        </div>
        <div className="main-slider-three__element__item-two">
          <img src="assets/images/shapes/hero-shapr-1-3.png" alt="element" />
        </div>
      </div>

      <div className="main-slider-three__element-two">
        <img src="assets/images/shapes/why-choose-tree.png" alt="element" />
      </div>

      <div className="main-slider-three__element-three">
        <span className="main-slider-three__element-three-item"></span>
        <span className="main-slider-three__element-three-item"></span>
        <span className="main-slider-three__element-three-item"></span>
      </div>
    </section>
  );
};

export default HeroSection;
