package com.utp.demo.service;

import org.springframework.stereotype.Service;
import java.util.*;

import com.utp.demo.model.Zapato;

@Service
public class ZapatoService {

    private List<Zapato> lista = new ArrayList<>();
        private int nextId = 6;

    public ZapatoService() {
        lista.add(new Zapato(1, "Caterpillar", 42, "Nuevo",           "Entregado a operario Luis Quispe - Área de construcción"));
        lista.add(new Zapato(2, "Bata",        40, "En uso",          "Asignado a técnico Pedro Salinas - Área de almacén"));
        lista.add(new Zapato(3, "Caterpillar", 41, "Usado para cambio","Suela desgastada, punta de acero intacta, requiere reemplazo"));
        lista.add(new Zapato(4, "Panter",      43, "Nuevo",           "Stock disponible - Área de metalmecánica"));
        lista.add(new Zapato(5, "Bata",        39, "Dado de baja",    "Correa rota y suela despegada, no apto para uso en planta"));
    }

    public List<Zapato> listar() {
        return lista;
    }

    public Zapato obtenerPorId(int id) {
        return lista.stream()
                .filter(z -> z.getId() == id)
                .findFirst()
                .orElse(null);
    }
     public Zapato guardar(Zapato zapato) {
        zapato.setId(nextId++);
        lista.add(zapato);
        return zapato;
    }

    public Zapato actualizar(int id, Zapato datos) {
        Zapato existente = obtenerPorId(id);
        if (existente == null) return null;
        existente.setMarca(datos.getMarca());
        existente.setTalla(datos.getTalla());
        existente.setEstado(datos.getEstado());
        existente.setObservacion(datos.getObservacion());
        return existente;
    }

    public boolean eliminar(int id) { return lista.removeIf(z -> z.getId() == id); }
}
