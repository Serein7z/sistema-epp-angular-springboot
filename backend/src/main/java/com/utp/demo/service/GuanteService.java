package com.utp.demo.service;

import org.springframework.stereotype.Service;
import java.util.*;

import com.utp.demo.model.Guante;

@Service
public class GuanteService {

    private List<Guante> lista = new ArrayList<>();
        private int nextId = 6;

    public GuanteService() {
        lista.add(new Guante(1, "Nitrilo",  "S", "Usado para cambio",  "Desgaste en dedos índice y medio, requiere reemplazo"));
        lista.add(new Guante(2, "Cuero",    "M", "Nuevo",              "Entregado a operario Pedro Salinas - Área de metalmecánica"));
        lista.add(new Guante(3, "Nitrilo",  "L", "En uso",             "Asignado a técnico Mario Flores - Área de químicos"));
        lista.add(new Guante(4, "Kevlar",   "M", "Nuevo",              "Stock de seguridad para cortes - Área de corte y ensamble"));
        lista.add(new Guante(5, "Cuero",    "L", "Dado de baja",       "Ruptura en la palma, no apto para uso"));
    }

    public List<Guante> listar() {
        return lista;
    }

    public Guante obtenerPorId(int id) {
        return lista.stream()
                .filter(g -> g.getId() == id)
                .findFirst()
                .orElse(null);
    }
      public Guante guardar(Guante guante) {
        guante.setId(nextId++);
        lista.add(guante);
        return guante;
    }

    public Guante actualizar(int id, Guante datos) {
        Guante existente = obtenerPorId(id);
        if (existente == null) return null;
        existente.setMaterial(datos.getMaterial());
        existente.setTalla(datos.getTalla());
        existente.setEstado(datos.getEstado());
        existente.setObservacion(datos.getObservacion());
        return existente;
    }

    public boolean eliminar(int id) { return lista.removeIf(g -> g.getId() == id); }
}
