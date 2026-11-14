import { useEffect, useState } from "react"
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Auth.module.css"
import { useNavigate, useSearchParams } from "react-router-dom";
interface AuthFormData {
    email:string,
    password:string
}

export default function Auth() {
    const [apiError, setApiError] = useState<string | null>(null);
    const {register, handleSubmit, formState: {errors}} = useForm<AuthFormData>();
    const { registerUser, login } = useAuth();
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const initialMode = searchParams.get("mode") === "login" ? "login" : "register";

    const [mode, setMode] = useState(initialMode);

    useEffect(()=>{
      const mode = searchParams.get("mode");
      if(mode)
        setMode(mode);
    },[searchParams])

    const onSubmit = async (data: AuthFormData) => {
        try{
            switch(mode) {
                case "register":
                    await registerUser(data.email,data.password);
                    break;
                case "login":
                    await login(data.email,data.password);
                    break;
            }
            navigate("/");
        } catch(error:any) {
            setApiError(error.message);
        }
    }

    return (
    <div className={styles.page}>
      <div className={styles.authContainer}>
        <h1 className={styles.pageTitle}>
          {mode === "register" ? "Create Account" : "Welcome Back"}
        </h1>

        <form className={styles.authForm} onSubmit={handleSubmit(onSubmit)} noValidate>
          {apiError && <div className={styles.apiError}>{apiError}</div>}

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="email">Email Address</label>
            <input
              type="email"
              className={styles.input}
              id="email"
              placeholder="you@example.com"
              {...register('email', { required: "Email is required" })}
            />
            {errors.email && <span className={styles.errorText}>{errors.email.message}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="password">Password</label>
            <input
              type="password"
              className={styles.input}
              id="password"
              placeholder="********"
              {...register('password', {
                required: "Password is required",
                minLength: { value: 5, message: "Min 5 characters" },
                maxLength: { value: 12, message: "Max 12 characters" },
              })}
            />
            {errors.password && <span className={styles.errorText}>{errors.password.message}</span>}
          </div>

          <button type="submit" className={styles.submitBtn}>
            {mode === "register" ? "Register" : "Login"}
          </button>
        </form>

        <div className={styles.toggleWrapper}>
          {mode === "register" ? (
            <p>
              Already have an account?{" "}
              <span className={styles.toggleLink} onClick={() => setMode("login")}>Login</span>
            </p>
          ) : (
            <p>
              Don't have an account?{" "}
              <span className={styles.toggleLink} onClick={() => setMode("register")}>Register</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}