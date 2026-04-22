import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
    const [nuevoNombre, setNuevoNombre] = useState("");
    const [users, setUsers] = useState([]);
    const [status, setStatus] = useState("");
    const [tasks, setTasks] = useState([]);
    const [pagina, setPagina] = useState(1);
    const [form, setForm] = useState({
        titulo: "",
        descripcion: "",
        estado: "",
        idUsuario: ""
    });
    const createTask = async () => { //Metodo Post de Tasks
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form)
        });

        window.location.reload();
    };
    const [editingTask, setEditingTask] = useState(null);
    const startEdit = (task) => {
        setEditingTask(task);
    };
    const deleteTask = async (id) => { //Metodo Delete de Tasks
        await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        setTasks(tasks.filter(t => t.id !== id));
    };
    const updateTask = async () => { //Metodo Put de Tasks
        await fetch(`${API_URL}/${editingTask.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editingTask)
        });

        setEditingTask(null);
        window.location.reload();
    };
    const createUser = async () => { //Metodo Post de Users (no pedido por el trabajo evaluativo)
        if (!nuevoNombre) return;

        await fetch(`https://localhost:7000/api/Users?nombre=${encodeURIComponent(nuevoNombre)}`, {
            method: "POST"
        });

        setNuevoNombre("");

        fetchUsers();
    };
    const fetchUsers = () => { //Metodo Get de Users (no pedido por el trabajo evaluativo)
        fetch("https://localhost:7000/api/Users")
            .then(res => res.json())
            .then(data => setUsers(data));
    };
    const deleteUser = async (id) => { //Metodo Delete de Users (no pedido por el trabajo evaluativo)
        await fetch(`https://localhost:7000/api/Users?id=${id}`, {
            method: "DELETE"
        });

        fetchUsers();
    };
    useEffect(() => { //Metodo Get de Users (no pedido por el trabajo evaluativo)
        fetchUsers();
    }, []);
    useEffect(() => {
        fetch("https://localhost:7000/api/Users")
            .then(res => res.json())
            .then(data => setUsers(data));
    }, []);

    const API_URL = "https://localhost:7000/api/Tasks";

    //Paginacion
    const tareasPorPagina = 4; //<- Cambia este valor para mostrar más o menos tareas por página

    const indiceFinal = pagina * tareasPorPagina;
    const indiceInicio = indiceFinal - tareasPorPagina;
    
    const tareasPaginadas = tasks.slice(indiceInicio, indiceFinal);
    const totalPaginas = Math.ceil(tasks.length / tareasPorPagina);

    //Metodo get de Tasks mas filtro
    useEffect(() => {
        let url = "https://localhost:7000/api/Tasks";

        if (status) {
            url += `?status=${encodeURIComponent(status)}`; //<- encodeURIComponent para manejar caracteres especiales en el estado (osea, el espacio de "en progreso"))
        }

        fetch(url)
            .then(res => res.json())
            .then(data => setTasks(data));
    }, [status]);

  return (
    <>
      <section id="center">
        <h1>Tareas</h1>
        
        <div>
                  <table border="1" cellPadding="8">
                      <thead>
                          <tr>
                              <th>Titulo</th>
                              <th>Descripcion</th>
                              <th>Estado</th>
                              <th>Usuario</th>
                              <th>Fecha</th>
                              <th>Acciones</th>
                          </tr>
                      </thead>

                      <tbody>
                          {tareasPaginadas.map((t) => (
                              <tr key={t.id}>
                                  <td>{t.titulo}</td>
                                  <td>{t.descripcion}</td>
                                  <td>{t.estado}</td>
                                  <td>{t.idUsuario}</td>
                                  <td>{new Date(t.fechaDeCreacion).toLocaleDateString()}</td>
                                  <td><button onClick={() => deleteTask(t.id)}>
                                      Eliminar
                                  </button> |
                                      <button onClick={() => startEdit(t)}>
                                          Editar
                                      </button></td>
                              </tr>
                          ))}
                      </tbody>
                  </table>

                  <select onChange={(e) => setStatus(e.target.value)}>
                      <option value="">Todas</option>
                      <option value="completada">Completadas</option>
                      <option value="en progreso">En progreso</option>
                      <option value="pendiente">Pendientes</option>
                  </select>

                  <div style={{ marginTop: "10px" }}>
                      <button
                          onClick={() => setPagina(pagina - 1)}
                          disabled={pagina === 1}
                      >
                          Anterior
                      </button>

                      <span style={{ margin: "0 10px" }}>
                          Pagina {pagina} de {totalPaginas}
                      </span>

                      <button
                          onClick={() => setPagina(pagina + 1)}
                          disabled={pagina === totalPaginas}
                      >
                          Siguiente
                      </button>
                  </div>

                  <input
                      placeholder="Titulo"
                      onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  />

                  <input
                      placeholder="Descripcion"
                      onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  />

                  <select
                      value={form.estado}
                      onChange={(e) => setForm({ ...form, estado: e.target.value })}
                  >
                      <option value="">Seleccionar estado</option>
                      <option value="pendiente">Pendiente</option>
                      <option value="en progreso">En progreso</option>
                      <option value="completada">Completada</option>
                  </select>

                  <button onClick={createTask}>Crear</button>
                
                  {editingTask && (
                      <div>
                          <input
                              value={editingTask.titulo}
                              onChange={(e) =>
                                  setEditingTask({ ...editingTask, titulo: e.target.value })
                              }
                          />

                          <input
                              value={editingTask.descripcion}
                              onChange={(e) =>
                                  setEditingTask({ ...editingTask, descripcion: e.target.value })
                              }
                          />

                          <select
                              value={editingTask.estado}
                              onChange={(e) =>
                                  setEditingTask({ ...editingTask, estado: e.target.value })
                              }
                          >
                              <option value="pendiente">Pendiente</option>
                              <option value="en progreso">En progreso</option>
                              <option value="completada">Completada</option>
                          </select>

                          <button onClick={updateTask}>Guardar</button>
                      </div>
                  )}

                  <h2>Usuarios</h2>

                  <h2>Crear usuario</h2>

                  <input
                      type="text"
                      placeholder="Nombre del usuario"
                      value={nuevoNombre}
                      onChange={(e) => setNuevoNombre(e.target.value)}
                  />

                  <button onClick={createUser}>
                      Crear
                  </button>

                  <p>Usuario seleccionado: {form.idUsuario}</p>

                  <table border="1" cellPadding="8">
                      <thead>
                          <tr>
                              <th>Nombre</th>
                              <th>Email</th>
                              <th>ID</th>
                              <th>Fecha creacion</th>
                              <th>Rellenar</th>
                          </tr>
                      </thead>
                      
                      <tbody>
                          {users.map((u) => (
                              <tr key={u.id}>
                                  <td>{u.nombre}</td>
                                  <td>{u.email}</td>
                                  <td>{u.id}</td>
                                  <td>{new Date(u.fechaDeCreacion).toLocaleDateString()}</td>
                                  <td>
                                      <button onClick={() => setForm({ ...form, idUsuario: u.id })}>Rellenar</button>
                                      |
                                      <button onClick={() => deleteUser(u.id)}>
                                          Eliminar
                                      </button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
        </div>

        <p> Nota: Debe borrar todas las tareas relacionadas a un usuario antes de poder borrar al usuario</p>

      </section>

      <div className="ticks"></div>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
