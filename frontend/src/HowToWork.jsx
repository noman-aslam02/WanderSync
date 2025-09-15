const HowToWork = () => {
  return (
    <section className="how-to-work section-space">
      <div className="container">
        <div className="sec-title text-center">
          <h6 className="sec-title__tagline bw-split-in-right">How It Works</h6>
          <h3 className="sec-title__title bw-split-in-left">How It Works Step by Step</h3>
        </div>
        <div className="row gutter-y-40">
          <div className="col-lg-4 col-md-6">
            <div className="how-to-work__item wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="300ms">
              <div className="how-to-work__icon">
                <i className="icon-icon-1"></i>
                <span className="how-to-work__icon__count"></span>
              </div>
              <h4 className="how-to-work__title">Select Destination</h4>
              <p className="how-to-work__text">
                In a free hour, when our power of choice is untrammelled and when nothing prevents dolor sit amet,
                consectetur
              </p>
            </div>
          </div>
          <div className="col-lg-4 col-md-6">
            <div className="how-to-work__item wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="500ms">
              <div className="how-to-work__icon">
                <i className="icon-icon-2"></i>
                <span className="how-to-work__icon__count"></span>
              </div>
              <h4 className="how-to-work__title">Make an Appointments</h4>
              <p className="how-to-work__text">
                Integer feugiat tortor non there are many other nullam In a free hour, when our power of choice is
                untrammelled
              </p>
            </div>
          </div>
          <div className="col-lg-4 col-md-6">
            <div className="how-to-work__item wow fadeInUp" data-wow-duration="1500ms" data-wow-delay="700ms">
              <div className="how-to-work__icon">
                <i className="icon-like"></i>
                <span className="how-to-work__icon__count"></span>
              </div>
              <h4 className="how-to-work__title">Enjoy Our Tour</h4>
              <p className="how-to-work__text">
                In a free hour, when our power of choice is untrammelled and when nothing prevents non there
              </p>
            </div>
          </div>
        </div>
        <div className="how-to-work__shape">
          <img src="assets/images/shapes/line-how-to.png" alt="" />
        </div>
      </div>
      <div className="how-to-work__element">
        <img src="assets/images/resources/how-lagges.png" alt="" />
      </div>
    </section>
  );
};

export default HowToWork;
