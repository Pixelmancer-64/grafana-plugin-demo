import React, { useEffect, useState, useCallback } from "react";
import { Input, MultiSelect, Spinner } from "@grafana/ui";
//import { FixedSizeList as List, ListChildComponentProps } from "react-window";
import { User, Channel } from "types/models";
import sleep from "utils/sleeps";
import debounce from "utils/debounce"

const PAGE_SIZE = 30;
const GLOBAL_DELAY = 1000; // debug

export const UsersTable = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [lastKey, setLastKey] = useState<string | null>(null); // Last key from database, checks if the table rendered every single user
  const [loading, setLoading] = useState(false);

  const fetchUsers = async (reset = false) => {
    if (loading) return;

    setLoading(true);
    await sleep(GLOBAL_DELAY); // Fake delay for debug

    const url = new URL("http://localhost:3100/api/users"); // TODO: Grafana Proxy
    url.searchParams.set("limit", PAGE_SIZE.toString());
    if (!reset && lastKey) {
      url.searchParams.set("lastKey", lastKey);
    }

    try {
      const res = await fetch(url.toString());
      const data = await res.json();

      setUsers((prev) => (reset ? data.users : [...prev, ...data.users]));
      setLastKey(data.lastKey || null);
    } catch (err) {
      console.error(err); // TODO: Proper Error Handling
    } finally {
      setLoading(false);
    }
  };

  // useEffect for infinite scroll
  useEffect(() => {
    const handleScroll = debounce(() => {
      if (loading || !lastKey) return;
  
      const scrollTop = window.scrollY;
      const clientHeight = window.innerHeight;
      const scrollHeight = document.documentElement.scrollHeight;
  
      if (scrollTop + clientHeight >= scrollHeight - 400) {
        fetchUsers(false);
      }
    }, 200);
  
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, lastKey]); // TODO: Handle closure

  // update database
  const handleUpdate = async (user: User, updatedUser: Partial<User>) => {
    const sanitized: Record<string, any> = {};

    Object.entries(updatedUser).forEach(([key, value]) => {
      if (value !== undefined && value !== "") sanitized[key] = value;
    });

    if (Object.keys(sanitized).length === 0) return; // Todo: Fazer uma validação de fato

    try {
      const res = await fetch(`http://localhost:3100/api/users/${user.userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sanitized),
      });

      if (!res.ok) throw new Error(`User ${user.userId} - Update Failed`);

      // TODO: Sincronizar validação do banco com a validação do front
      //const updatedUser = await res.json();

    } catch (err) {
      alert("Error updating user: " + err);
    }
  };

  const handleChange = useCallback(
    (index: number, key:string, value: string | string[]) => {
      setUsers((prev) => {
        const newUsers = [...prev];
        newUsers[index] = { ...newUsers[index], [key]: value };
        return newUsers;
      });
    },
    []
  );


  useEffect(() => {
    fetchUsers(true);
  }, []);

  return (
    <div
    >
      <table className="filter-table" style={{ width: "100%"}}>
        <thead>
          <tr>
            <th>User ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Types</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr key={user.userId}>
              <td>{user.userId}</td>
              <td>
                <Input
                  value={user.fullName || "N/A"}
                  onChange={(e) => handleChange(index, "fullName", e.currentTarget.value)}
                  onBlur={() =>
                    handleUpdate(user, { fullName: user.fullName ?? "" })
                  }
                />
              </td>
              <td>
                <Input
                  value={user.email || "N/A"}
                  onChange={(e) => handleChange(index, "email", e.currentTarget.value)}
                  onBlur={() =>
                    handleUpdate(user, { email: user.email ?? "" })
                  }
                />
              </td>
              <td>
                <Input
                  value={user.role || "N/A"}
                  disabled
                  onBlur={() =>
                    handleUpdate(user, { role: user.role ?? "" })
                  }
                />
              </td>
              <td>
                <MultiSelect
                  options={Object.values(Channel).map((ch) => ({ label: ch, value: ch }))}
                  value={user.channels?.map((ch) => ({ label: ch, value: ch })) || []}
                  placeholder="Notifications Disabled"
                  onChange={(vals) => {
                    const newChannels = vals.map((v) => v.value).filter((v) => v !== undefined);
                    handleChange(index, "channels", newChannels)
                    handleUpdate(user, { channels: newChannels.length > 0 ? newChannels as Channel[] : [] });
                  }}

                />
              </td>
            </tr>
          ))}

          {loading &&
              <tr key={`skeleton`}>
                {Array.from({ length: 5 /* table columns */ }).map((_, j) => (
                  <td key={j}><Spinner size="sm" /></td>
                ))}
              </tr>
          }
        </tbody>
      </table>
    </div>
  );
};
