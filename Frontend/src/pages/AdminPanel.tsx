import { useEffect, useState } from "react";
import api from "../api/client";
import styles from "../styles/AdminPanel.module.css";

interface Device {
  id: number;
  name: string;
  type: string;
  ipAddress: string;
  isOn: boolean;
}

export default function AdminPanel() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("ESP32");
  const [ipAddress, setIpAddress] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = async () => {
    try {
      const response = await api.get<Device[]>("/Device");
      setDevices(response.data);
    } catch {
      setError("Nie udało się pobrać urządzeń.");
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingId !== null) {
        await api.put(`/Device/${editingId}`, { name, type, ipAddress });
        setEditingId(null);
      } else {
        await api.post("/Device", { name, type, ipAddress });
      }

      setName("");
      setType("ESP32");
      setIpAddress("");
      fetchDevices();
    } catch {
      setError("Błąd podczas zapisywania urządzenia.");
    }
  };

  const handleEdit = (device: Device) => {
    setEditingId(device.id);
    setName(device.name);
    setType(device.type);
    setIpAddress(device.ipAddress);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
    setType("ESP32");
    setIpAddress("");
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/Device/${id}`);
      fetchDevices();
    } catch {
      setError("Błąd podczas usuwania urządzenia.");
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Panel Administratora - Urządzenia</h1>

      {error && <div className={styles.error}>{error}</div>}

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Nazwa urządzenia"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className={styles.input}
        />
        <input
          type="text"
          placeholder="Typ"
          value={type}
          onChange={(e) => setType(e.target.value)}
          required
          className={styles.input}
        />
        <input
          type="text"
          placeholder="Adres IP"
          value={ipAddress}
          onChange={(e) => setIpAddress(e.target.value)}
          required
          className={styles.input}
        />

        <div className={styles.formActions}>
          <button type="submit" className={styles.primaryBtn}>
            {editingId !== null ? "Zapisz zmiany" : "Dodaj urządzenie"}
          </button>
          {editingId !== null && (
            <button type="button" onClick={handleCancelEdit} className={styles.secondaryBtn}>
              Anuluj
            </button>
          )}
        </div>
      </form>

      <div className={styles.list}>
        {devices.length === 0 ? (
          <p className={styles.empty}>Brak dodanych urządzeń.</p>
        ) : (
          devices.map((device) => (
            <div key={device.id} className={styles.card}>
              <div>
                <h3 className={styles.deviceName}>{device.name}</h3>
                <p className={styles.deviceMeta}>
                  {device.type} • {device.ipAddress}
                </p>
              </div>
              <div className={styles.cardActions}>
                <button onClick={() => handleEdit(device)} className={styles.editBtn}>
                  Edytuj
                </button>
                <button onClick={() => handleDelete(device.id)} className={styles.deleteBtn}>
                  Usuń
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}