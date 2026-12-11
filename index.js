// Carga las variables del archivo .env en process.env
require('dotenv').config()

const express = require('express')
const cors = require('cors')
const nodemailer = require('nodemailer')

const app = express()

//MIDDLEWARES

// Solo dejamos que nuestra web de React haga peticiones a este servidor
app.use(cors({ origin: process.env.FRONTEND_URL }))

// Permite leer el JSON que llega en el body de las peticiones (req.body)
app.use(express.json())

// CONFIGURACIÓN DE NODEMAILER 

// El "transporter" es el cartero: sabe con qué cuenta enviar los emails
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

//  RUTAS 

// Ruta de prueba: para comprobar que el servidor funciona
app.get('/', (req, res) => {
  res.json({ message: 'API de Luz de Agosto funcionando' })
})

// Ruta del formulario de contacto
app.post('/api/contact', async (req, res, next) => {
  try {
    // Sacamos los datos que nos envía el formulario
    const { nombre, email, telefono, sesion, fecha, mensaje } = req.body

    // Validación: si falta algún campo obligatorio, respondemos con error 400
    if (!nombre || !email || !sesion || !mensaje) {
      return res.status(400).json({ message: 'Faltan campos obligatorios' })
    }

    // Enviamos el email
    await transporter.sendMail({
      from: `"Web Luz de Agosto" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // nos lo enviamos a nosotras mismas
      replyTo: email,             // al pulsar "Responder" en Gmail, se responde al cliente
      subject: `Nueva solicitud: ${sesion} - ${nombre}`,
      text: `Nombre: ${nombre}
Email: ${email}
Teléfono: ${telefono || 'No indicado'}
Tipo de sesión: ${sesion}
Fecha preferida: ${fecha || 'No indicada'}

Mensaje:
${mensaje}`,
    })

    // Todo ha ido bien: respondemos con 200
    res.status(200).json({ message: 'Mensaje enviado correctamente' })
  } catch (error) {
    // Si algo falla, se lo pasamos al gestor de errores de abajo
    next(error)
  }
})

//GESTOR DE ERRORES 

// Express sabe que es el gestor de errores porque recibe 4 parámetros
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({ message: 'Error al enviar el mensaje' })
})

//ARRANCAR EL SERVIDOR

const PORT = process.env.PORT || 5005

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
})