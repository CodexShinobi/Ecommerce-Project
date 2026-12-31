import { Link } from "react-router-dom";
import logo from "../assets/logo.png";

const Logo = ({ className = "w-28 sm:w-32", ...props }) => (
  <Link to="/" viewTransition className="shrink-0" {...props}>
    <img src={logo} alt="Forever, home" width="249" height="71" className={className} />
  </Link>
);

export default Logo;
