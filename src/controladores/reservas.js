function crearControladorReservas(servicioReservas) {
  async function listar(req, res, next) {
    try {
      const reservas = await servicioReservas.listar();

      res.render("reservas/lista", {
        title: "Reservas",
        reservas,
      });
    } catch (error) {
      next(error);
    }
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      title: "Nueva reserva",
      error: null,
      datos: null,
    });
  }

  async function detalle(req, res, next) {
    try {
      const reserva = await servicioReservas.buscarPorId(req.params.id);

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          titulo: "Reserva no encontrada",
          mensaje: "La reserva solicitada no existe.",
        });
      }

      res.render("reservas/detalle", {
        title: "Detalle de reserva",
        reserva,
      });
    } catch (error) {
      next(error);
    }
  }

  async function crear(req, res, next) {
    try {
      await servicioReservas.crear(req.reservaValidada);
      res.redirect("/reservas");
    } catch (error) {
      next(error);
    }
  }

  return {
    listar,
    mostrarFormulario,
    detalle,
    crear,
  };
}

module.exports = crearControladorReservas;
