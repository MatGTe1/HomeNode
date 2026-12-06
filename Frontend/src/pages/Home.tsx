import { useEffect, useState } from "react";
import api from "../api/client";
import styles from "../styles/Home.module.css";

interface Device {
  id: number;
  name: string;
  type: string;
  mqttTopic: string;
  ipAddress: string;
  isOn: boolean;
}

export default function Home() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await api.get<Device[]>("/Device");
        setDevices(response.data);
      } catch {
        setError("Failed to load devices.");
      } finally {
        setLoading(false);
      }
    };

    fetchDevices();
  }, []);

  const handleToggle = async (device: Device) => {
    setError(null);
    setTogglingId(device.id);

    try {
      const nextState = !device.isOn;
      const response = await api.patch<Device>(
        `/Device/${device.id}/state`,
        nextState,
        { headers: { "Content-Type": "application/json" } }
      );

      setDevices((prev) =>
        prev.map((d) => (d.id === device.id ? response.data : d))
      );
    } catch {
      setError(`Failed to toggle state for: ${device.name}`);
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.loading}>Loading devices...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Manage your nodes</h1>

      {error && <div className={styles.error}>{error}</div>}

      {devices.length === 0 ? (
        <p className={styles.empty}>
          No devices found. Add your first device in the Admin Panel.
        </p>
      ) : (
        <div className={styles.grid}>
          {devices.map((device) => (
            <div
              key={device.id}
              className={`${styles.card} ${device.isOn ? styles.cardActive : ""}`}
            >
              <div>
                <h3 className={styles.deviceName}>{device.name}</h3>
                <p className={styles.deviceMeta}>{device.type}</p>
              </div>

              <button
                onClick={() => handleToggle(device)}
                disabled={togglingId === device.id}
                className={device.isOn ? styles.btnOn : styles.btnOff}
              >
                {togglingId === device.id ? "..." : device.isOn ? "ON" : "OFF"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}