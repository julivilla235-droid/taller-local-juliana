function registrarUsuario() {
  // Crear variables
  let nombres = document.getElementById('nombres').value.trim();
  let apellidos = document.getElementById('apellidos').value.trim();
  let correo = document.getElementById('correo').value.trim();
  let clave = document.getElementById('clave').value.trim();
  let confirmarClave = document.getElementById('confirmarClave').value.trim();
  let fechaNacimiento = document.getElementById('fechaNacimiento').value.trim();

  // Confirmar que los campos no estén en blanco
  if (nombres === "" || apellidos === "" || correo === "" || clave === "" || confirmarClave === "" || fechaNacimiento === "") {
    alert("⚠️ Por favor llene todos los campos");
    return;
  }

  // Validar coincidencia de claves
  if (clave !== confirmarClave) {
    alert("❌ Las claves no coinciden");
    document.getElementById('clave').style.borderColor = "red";
    document.getElementById('confirmarClave').style.borderColor = "red";
    return;
  }

  // Validar longitud mínima de clave
  if (clave.length < 8) {
    alert("🔒 La clave debe tener mínimo 8 caracteres");
    document.getElementById('clave').style.borderColor = "red";
    return;
  }

  // Validar que el usuario no este registrado
  if (localStorage.getItem('usuario_' + correo)){
    alert('El correo ya esta registrado');
    return;
  }

  // se crea el objeto para guardarlo en localstorage
  let usuario = {
    nombres:nombres,
    apellidos:apellidos,
    correo:correo,
    clave:clave,
    fechaNacimiento:fechaNacimiento,
  };

  //Guardar los datos en localstorage
  localStorage.setItem('usuario_' + correo, JSON.stringify(usuario));
  alert('Registro Exitoso');
  window.location.href = 'index.html';
}

function iniciarSesion() {
  let correo = document.getElementById('correo').value.trim();
  let clave = document.getElementById('clave').value.trim();

  // Recuperar datos del localStorage
  let datos = localStorage.getItem('usuario_' + correo);

  if (!datos) {
    alert('❌ Usuario no encontrado');
    return;
  }

  let usuario = JSON.parse(datos);
  if (usuario.clave !== clave) {
    alert('🔒 Clave incorrecta');
    return;
  }

  // Guardar usuario activo
  localStorage.setItem('usuarioActivo', correo);
  alert('✅ Inicio de sesión exitoso');
  window.location.href = 'inicio.html';
}

function mostrarBienvenida() {
    let correoActivo = localStorage.getItem('usuarioActivo');
    if (!correoActivo) {
        window.location.href = 'index.html';
        return;
    }

    let datos = JSON.parse(localStorage.getItem('usuario_' + correoActivo));
    
    if (!datos) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('mensajeBienvenida').innerHTML = 
        `Bienvenido/a, <a href='perfil.html'>${datos.nombres}</a>`;

    mostrarTareas(); 
}

function cerrarSesion(){
  localStorage.removeItem('usuarioActivo'); 
  const confirmar = confirm("¿Deseas salir del sitio?");

  if(confirmar) {
    alert(" Gracias por visitar la pagina. ¡Hasta pronto!");

    setTimeout(() => {
      window.location.href = "https://www.google.com";
    }, 500)

  } else {
    alert(" Que bueno que decidiste quedarte.")
  }
}

function guardarTarea(event) {
  // Evitar que el formulario recargue la página
  if (event && event.preventDefault) event.preventDefault();

  let tarea = document.getElementById('nuevaTarea').value;

    if (!tarea.trim()) { 
        alert('Por favor, ingresa una tarea válida');
        return;
    }

    let correoActivo = localStorage.getItem('usuarioActivo');
    let listaTareas = JSON.parse(localStorage.getItem('tareas_' + correoActivo)) || [];
   

    listaTareas.push(tarea); 
    localStorage.setItem('tareas_' + correoActivo, JSON.stringify(listaTareas));
    
    document.getElementById('nuevaTarea').value = '';

    alert('Tarea guardada correctamente');
    mostrarTareas();
}

function mostrarTareas() {
    let correoActivo = localStorage.getItem('usuarioActivo');
    let tareas = JSON.parse(localStorage.getItem('tareas_' + correoActivo)) || [];

    let lista = document.getElementById('listaTareas');
    lista.innerHTML = '';

    tareas.forEach((tarea, indice) => {
        lista.innerHTML += `
        <tr>
            <td> ${tarea} </td>
            <td><button onclick="irAEditar(${indice})">Editar</button></td>
            <td><button onclick="eliminarTarea(${indice})">Eliminar</button></td>
        </tr>`;
    });
}

function eliminarTarea(indice) {
    let confirmacion = confirm('¿Estás seguro de que deseas eliminar esta tarea?');

    if (confirmacion) { 
        let correoActivo = localStorage.getItem('usuarioActivo');
        let tareas = JSON.parse(localStorage.getItem('tareas_' + correoActivo)) || [];

        tareas.splice(indice, 1); 
        localStorage.setItem('tareas_' + correoActivo, JSON.stringify(tareas));
        
        alert('Tarea eliminada correctamente');
        mostrarTareas();
    }
}

let indiceTareaEditando = null;

function irAEditar(indice) {
    let correoActivo = localStorage.getItem('usuarioActivo');
    let tareas = JSON.parse(localStorage.getItem('tareas_' + correoActivo)) || [];

    let tarea = tareas[indice];
    document.getElementById('tareaEditada').value = tarea;
    indiceTareaEditando = indice;


    document.getElementById('editarModal').style.display = 'block';
}

function guardarEdicion() {
    if (indiceTareaEditando === null) return;

    let nuevaTarea = document.getElementById('tareaEditada').value.trim();
    if (!nuevaTarea) {
        alert('La tarea no puede estar vacía');
        return;
    }

    let correoActivo = localStorage.getItem('usuarioActivo');
    let tareas = JSON.parse(localStorage.getItem('tareas_' + correoActivo)) || [];

    tareas[indiceTareaEditando] = nuevaTarea;
    localStorage.setItem('tareas_' + correoActivo, JSON.stringify(tareas));

    cerrarModal();
    mostrarTareas();
}

function cerrarModal() {
  document.getElementById('editarModal').style.display = 'none';
  indiceTareaEditando = null;
}

// Cerrar modal al hacer clic en la X
document.addEventListener('DOMContentLoaded', function() {
  document.querySelector('.close').addEventListener('click', cerrarModal);
});

// Cerrar modal al hacer clic fuera del contenido
window.addEventListener('click', function(event) {
  if (event.target == document.getElementById('editarModal')) {
    cerrarModal();
  }
});

function cargarDatosUsuario() {
  let correoActivo = localStorage.getItem('usuarioActivo');
  if (!correoActivo) {
    window.location.href = 'index.html';
    return;
  }

  let datos = JSON.parse(localStorage.getItem('usuario_' + correoActivo));
  if (!datos) {
    window.location.href = 'index.html';
    return;
  }

  // Llenar el formulario con los datos del usuario
  document.getElementById('nombres').value = datos.nombres || '';
  document.getElementById('apellidos').value = datos.apellidos || '';
  document.getElementById('correo').value = datos.correo || '';
  document.getElementById('fechaNacimiento').value = datos.fechaNacimiento || '';
}