const AboutSection = () =>{
    return (
              <section
      className="about-five about-five--two section-space"
      id="about"
    >
      <div className="container">
        <div className="row gutter-y-40 align-items-center">
          <div className="col-lg-6">
            <div
              className="about-five__thumb wow fadeInLeft"
              data-wow-duration="1500ms"
              data-wow-delay="300ms"
            >
              <div className="about-five__thumb__item">
                <img
                  src="assets/images/about/about-6-1.jpg"
                  alt="thumb item"
                />
              </div>
              <div className="about-five__thumb__item-small">
                <img
                  src="assets/images/about/about-s-6-1.jpg"
                  alt="thumb item"
                />
           
              </div>
           
            </div>
          </div>
          <div className="col-lg-6">
            <div className="about-five__right">
              <div className="sec-title">
                <h6 className="sec-title__tagline bw-split-in-right">
                  About company
                </h6>
                <h3 className="sec-title__title bw-split-in-left">
                  Amazing Featured Tour Package The World
                </h3>
              </div>
              <p
                className="about-five__top__text wow fadeInUp"
                data-wow-duration="1500ms"
                data-wow-delay="300ms"
              >
                It is a long established fact that a reader will be distracted
                the readable content of a page when looking at layout the point.
              </p>
              <div className="about-five__feature">
                <div
                  className="about-five__feature__item wow fadeInUp"
                  data-wow-duration="1500ms"
                  data-wow-delay="300ms"
                >
                  <div className="about-five__feature__content">
                    <div className="about-five__feature__icon">
                      <i className="icon-lowest-price"></i>
                    </div>
                    <h4 className="about-five__feature__title">
                      Low price & friendly
                    </h4>
                  </div>
                  <p className="about-five__feature__text">
                    Pellentesque ut vehicula sapien dictumst. Maecenas ante.
                  </p>
                </div>
                <div
                  className="about-five__feature__item wow fadeInUp"
                  data-wow-duration="1500ms"
                  data-wow-delay="400ms"
                >
                  <div className="about-five__feature__content">
                    <div className="about-five__feature__icon">
                      <i className="icon-travle"></i>
                    </div>
                    <h4 className="about-five__feature__title">
                      Trusted travel guide
                    </h4>
                  </div>
                  <p className="about-five__feature__text">
                    Pellentesque ut vehicula sapien dictumst. Maecenas ante.
                  </p>
                </div>
              </div>
              <div
                className="about-five__button wow fadeInUp"
                data-wow-duration="1500ms"
                data-wow-delay="300ms"
              >
                <a
                  href="blog-details-left.html"
                  className="gotur-btn gotur-btn--primary"
                >
                  Discover More{" "}
                  <span className="icon">
                    <i className="icon-right"></i>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="about-five__element-three">
        <img src="assets/images/shapes/about-1-1.png" alt="" />
      </div>
      <div className="about-five__element-four">
        <img src="assets/images/shapes/perasut-1-1.png" alt="" />
      </div>
    </section>
    )
}
export default AboutSection