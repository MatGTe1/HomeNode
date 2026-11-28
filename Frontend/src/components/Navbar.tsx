import { Link } from "react-router-dom";
import styles from "../styles/Navbar.module.css";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const {user, logout} = useAuth();

    const isAdmin = user?.role === "Admin";

    return (
        <nav className={styles.navbar}>
            <div className={styles.navbarContainer}>
                <Link to="/" className={styles.navbarBrand}>
                    HomeNode
                </Link>
                
                <div className={styles.navbarLinks}>
                    <Link to="/" className={styles.navLink}>Home</Link>

                    {isAdmin && <Link to="/admin" className={styles.navLink}>Admin Panel</Link>}
                </div>
                
                <div className={styles.navbarAuth}>
                    { user ? (
                        <>
                            <span style={{color:"white"}}>{user.email}</span>
                            <button className={styles.registerBtn} onClick={logout}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/auth?mode=login" className={styles.loginLink}>Login</Link>
                            <Link to="/auth?mode=register" className={styles.registerBtn}>Register</Link>
                        </>
                    )}
                </div>
            </div>  
        </nav>
    );
}