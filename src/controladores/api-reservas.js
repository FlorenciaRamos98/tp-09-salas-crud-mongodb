const mongoose = require("mongoose");

function crearControladorApiReservas(servicioReservas) {
  async function listar(req, res, next) {
    try {
      const filtros = {};

      if (req.query.sala !== undefined) {
        if (typeof req.query.sala !== "string") {
          return res.status(400).json({
            error: "El parámetro sala debe tener un único valor de texto.",
          });
        }

        filtros.sala = req.query.sala;
      }

      const reservas = await servicioReservas.listar(filtros);

      res.json(reservas.map((reserva) => formatearReserva(reserva)));
    } catch (error) {
      next(error);
    }
  }

  async function detalle(req, res, next) {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          error: "El identificador de la reserva no es válido.",
        });
      }

      const reserva = await servicioReservas.buscarPorId(id);

      if (!reserva) {
        return res.status(404).json({
          error: "La reserva solicitada no existe.",
        });
      }

      res.json(formatearReserva(reserva));
    } catch (error) {
      next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          error: "El cuerpo de la solicitud debe ser un objeto JSON.",
        });
      }

      const { estudiante, email, sala, fecha, turno, personas } = req.body;

      if (
        typeof estudiante !== "string" ||
        typeof email !== "string" ||
        typeof sala !== "string" ||
        typeof fecha !== "string" ||
        typeof turno !== "string" ||
        typeof personas !== "number" ||
        !Number.isInteger(personas)
      ) {
        return res.status(400).json({
          error: "Los datos de la reserva no tienen los tipos requeridos.",
        });
      }

      const datos = {
        estudiante,
        email,
        sala,
        fecha,
        turno,
        personas,
      };

      const reserva = await servicioReservas.crear(datos);
      const reservaFormateada = formatearReserva(reserva);

      res
        .status(201)
        .location(`/api/reservas/${reservaFormateada.id}`)
        .json(reservaFormateada);
    } catch (error) {
      next(error);
    }
  }

  // Reemplazar una reserva completa (PUT)

  async function reemplazar(req, res, next) {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          error: "El identificador de la reserva no es válido.",
        });
      }

      const reserva = await servicioReservas.reemplazar(
        id,
        req.reservaValidada,
      );

      if (!reserva) {
        return res.status(404).json({
          error: "La reserva solicitada no existe.",
        });
      }

      res.json(formatearReserva(reserva));
    } catch (error) {
      next(error);
    }
  }

  // Actualizar parcialmente una reserva (PATCH)
  async function actualizar(req, res, next) {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          error: "El identificador de la reserva no es válido.",
        });
      }

      if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
      ) {
        return res.status(400).json({
          error: "El cuerpo de la solicitud debe ser un objeto JSON.",
        });
      }

      const camposPermitidos = ["personas", "estado"];
      const camposRecibidos = Object.keys(req.body);

      const contieneCamposNoPermitidos = camposRecibidos.some(
        (campo) => !camposPermitidos.includes(campo),
      );

      if (contieneCamposNoPermitidos || camposRecibidos.length === 0) {
        return res.status(400).json({
          error:
            "PATCH requiere al menos un campo permitido: personas o estado.",
        });
      }

      const cambios = {};

      if (Object.hasOwn(req.body, "personas")) {
        cambios.personas = req.body.personas;
      }

      if (Object.hasOwn(req.body, "estado")) {
        cambios.estado = req.body.estado;
      }

      const reserva = await servicioReservas.actualizar(id, cambios);

      if (!reserva) {
        return res.status(404).json({
          error: "La reserva solicitada no existe.",
        });
      }

      res.json(formatearReserva(reserva));
    } catch (error) {
      next(error);
    }
  }

  // Eliminar físicamente una reserva (DELETE)
  async function eliminar(req, res, next) {
    try {
      const { id } = req.params;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          error: "El identificador de la reserva no es válido.",
        });
      }

      const eliminada = await servicioReservas.eliminar(id);

      if (!eliminada) {
        return res.status(404).json({
          error: "La reserva solicitada no existe.",
        });
      }

      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }

  function formatearReserva(reserva) {
    const { _id, ...campos } = reserva;

    return {
      id: String(_id),
      ...campos,
    };
  }

  return {
    listar,
    detalle,
    crear,
    reemplazar,
    actualizar,
    eliminar,
  };
}

module.exports = crearControladorApiReservas;
