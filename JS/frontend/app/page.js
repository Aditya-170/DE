"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const[formUsers , setFormUsers] = useState([]);
  const[formName , setFormName] = useState("");
  const [email, setEmail] = useState("");
  const fetchformUsers = async () => {
    const res = await fetch("http://localhost:5000/form/users");
    const data = await res.json();
    setFormUsers(data);
  };

  useEffect(() => {
    fetchformUsers();
  }, []);

  const addformUser = async () => {
    if (!formName.trim() || !email.trim()) return;
    await fetch("http://localhost:5000/form/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: formName, email }),
    });
    setFormName("");
    setEmail("");
    fetchformUsers();
  };

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:5000/users");
    const data = await res.json();
    setUsers(data);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const addUser = async () => {
    if (!name.trim()) return;
    await fetch("http://localhost:5000/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setName("");
    fetchUsers();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Users (Next.js + MySQL + Docker)</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter name"
      />
      <button onClick={addUser}>Add</button>
      <ul>
        {users.map((u) => (
          <li key={u.id}>
            {u.id}. {u.name}
          </li>
        ))}
      </ul>

      <input
        value={formName}
        onChange={(e) => setFormName(e.target.value)}
        placeholder="Enter name"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email"
      />
      <button onClick={addformUser}>Add</button>
      <ul>
        {formUsers.map((u) => (
          <li key={u.id}>
            {u.id}. {u.name} - {u.email}
          </li>
        ))}
      </ul>

    </div>
  );
}