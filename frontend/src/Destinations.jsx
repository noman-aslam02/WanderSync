const DestinationsSection = () =>{
    return (
            
     <section className="popular-destination section-space" id="destination">
      <div className="container">
        <div className="sec-title text-center">
          <h6 className="sec-title__tagline bw-split-in-right">
            Popular Destination
          </h6>
          <h3 className="sec-title__title bw-split-in-left">
            Popular <span>Destinations</span>
          </h3>
        </div>
        <div className="row gutter-x-22 gutter-y-22">
          {/* Destination 1 */}
          <div className="col-xl-3 col-lg-4 col-md-4 col-sm-6">
            <div
              className="destinations-card wow fadeInUp"
              data-wow-duration="1500ms"
              data-wow-delay="100ms"
            >
              <div className="destinations-card__thumb">
                <img
                  src="assets/images/resources/destinations-1-1.jpg"
                  alt="destinations image"
                />
                <div className="destinations-card__group-card">
                  <p className="destinations-card__group-card__text">5 Tour+</p>
                  <p className="destinations-card__group-card__text">1 Hotel</p>
                </div>
              </div>
              <h4 className="destinations-card__title">
                <a href="destination-details.html">Matera, Italy</a>
              </h4>
            </div>
          </div>

          {/* Destination 2 */}
          <div className="col-xl-3 col-lg-4 col-md-4 col-sm-6">
            <div
              className="destinations-card wow fadeInUp"
              data-wow-duration="1500ms"
              data-wow-delay="300ms"
            >
              <div className="destinations-card__thumb">
                <img
                  src="assets/images/resources/destinations-1-2.jpg"
                  alt="destinations image"
                />
                <div className="destinations-card__group-card">
                  <p className="destinations-card__group-card__text">5 Tour+</p>
                  <p className="destinations-card__group-card__text">1 Hotel</p>
                </div>
              </div>
              <h4 className="destinations-card__title">
                <a href="destination-details.html">Ronda, Spain</a>
              </h4>
            </div>
          </div>

          {/* Destination 3 */}
          <div className="col-xl-3 col-lg-4 col-md-4 col-sm-6">
            <div
              className="destinations-card wow fadeInUp"
              data-wow-duration="1500ms"
              data-wow-delay="500ms"
            >
              <div className="destinations-card__thumb">
                <img
                  src="assets/images/resources/destinations-1-3.jpg"
                  alt="destinations image"
                />
                <div className="destinations-card__group-card">
                  <p className="destinations-card__group-card__text">5 Tour+</p>
                  <p className="destinations-card__group-card__text">1 Hotel</p>
                </div>
              </div>
              <h4 className="destinations-card__title">
                <a href="destination-details.html">Sintra, Portugal</a>
              </h4>
            </div>
          </div>

          {/* Destination 4 */}
          <div className="col-xl-3 col-lg-4 col-md-4 col-sm-6">
            <div
              className="destinations-card wow fadeInUp"
              data-wow-duration="1500ms"
              data-wow-delay="700ms"
            >
              <div className="destinations-card__thumb">
                <img
                  src="assets/images/resources/destinations-1-4.jpg"
                  alt="destinations image"
                />
                <div className="destinations-card__group-card">
                  <p className="destinations-card__group-card__text">5 Tour+</p>
                  <p className="destinations-card__group-card__text">1 Hotel</p>
                </div>
              </div>
              <h4 className="destinations-card__title">
                <a href="destination-details.html">Cesky, Krumlov</a>
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="popular-destination__element">
        <img src="assets/images/shapes/des-1-1.png" alt="" />
      </div>
    </section>
    )
}
export default DestinationsSection