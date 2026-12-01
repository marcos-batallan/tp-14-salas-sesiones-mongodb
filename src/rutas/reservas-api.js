const express = require("express");
const { exigirSesion } = require("../middleware/autenticacion");
const {
  validarReemplazoReserva,
  validarActualizacionReserva,
} = require("../middleware/cambios-reservas");

function crearRouterReservasApi(controladorReservas, validarReserva) {
  const router = express.Router();

  router.get("/", controladorReservas.listarApi);
  router.get("/consulta", controladorReservas.consultarApi);
  router.get("/:id", controladorReservas.obtenerApi);
  router.post("/", exigirSesion, validarReserva, controladorReservas.crearApi);
  router.delete("/:id", exigirSesion, controladorReservas.eliminarApi);
  router.put(
    "/:id",
    exigirSesion,
    validarReserva,
    validarReemplazoReserva,
    controladorReservas.reemplazarApi,
  );
  router.patch(
    "/:id",
    exigirSesion,
    validarActualizacionReserva,
    controladorReservas.actualizarApi,
  );

  return router;
}

module.exports = { crearRouterReservasApi };
