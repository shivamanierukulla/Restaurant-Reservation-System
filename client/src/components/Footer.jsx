import { MdRestaurant } from "react-icons/md";
import { FiInstagram, FiTwitter, FiFacebook } from "react-icons/fi";

const Footer = () => {
  return (
    <footer className="rr-footer mt-auto">
      <div className="container">
        <div className="row gy-4 align-items-center">
          <div className="col-md-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <MdRestaurant size={22} className="text-accent" />
              <span className="fw-bold fs-5 text-white">
                La<span className="text-accent">Maison</span>
              </span>
            </div>
            <p className="text-secondary small mb-0">
              Exquisite dining experiences crafted with passion. Reserve your table today.
            </p>
          </div>

          <div className="col-md-4 text-md-center">
            <div className="small text-secondary">
              <div>📍 123 Gourmet Lane, Culinary District</div>
              <div>📞 +1 (555) 123-4567</div>
              <div>🕐 10:00 AM – 11:00 PM Daily</div>
            </div>
          </div>

          <div className="col-md-4 text-md-end">
            <div className="d-flex gap-3 justify-content-md-end">
              <a href="#" className="social-link" aria-label="Instagram"><FiInstagram size={18} /></a>
              <a href="#" className="social-link" aria-label="Twitter"><FiTwitter size={18} /></a>
              <a href="#" className="social-link" aria-label="Facebook"><FiFacebook size={18} /></a>
            </div>
          </div>
        </div>

        <hr className="border-secondary my-4" />
        <div className="text-center text-secondary small">
          © {new Date().getFullYear()} LaMaison Restaurant. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
