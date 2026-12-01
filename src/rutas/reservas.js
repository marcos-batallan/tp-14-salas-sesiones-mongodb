const express = require("express");
const { exigirSesion } = require("../middleware/autenticacion");
const { prepararAreaReservas } = require("../middleware/reservas");

function crearRouterReservas(controladorReservas, validarReserva) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controladorReservas.listarReservas);

  router.get("/nueva", exigirSesion, controladorReservas.mostrarNuevaReserva);

  router.get(
    "/:id/editar",
    exigirSesion,
    controladorReservas.mostrarEditarReserva,
  );
  router.post(
    "/:id/editar",
    exigirSesion,
    controladorReservas.guardarEditarReserva,
  );

  router.get(
    "/:id/estado",
    exigirSesion,
    controladorReservas.mostrarEstadoReserva,
  );
  router.post(
    "/:id/estado",
    exigirSesion,
    controladorReservas.guardarEstadoReserva,
  );

  router.get(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.mostrarConfirmacionEliminarReserva,
  );
  router.post(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.guardarEliminarReserva,
  );

  router.get("/:id", controladorReservas.mostrarDetalleReserva);
  router.post(
    "/",
    exigirSesion,
    validarReserva,
    controladorReservas.crearReserva,
  );

  return router;
}

module.exports = { crearRouterReservas };
