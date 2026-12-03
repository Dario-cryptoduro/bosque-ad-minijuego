# Bosque AD - Minijuego SOR

Minijuego educativo para la asignatura **Sistemas Operativos en Red (SOR)** de SMR.

## Objetivo del juego

Explora un bosque de Active Directory (bastante amplio) y **encuentra el grupo que está mal configurado**.

Hay **un único grupo incorrecto**. El resto de la estructura es válida según las reglas de ámbito de grupos de Active Directory.

### Reglas que debes recordar (resumen rápido)

| Tipo de grupo       | Puede contener miembros de...                          | Se puede usar en...          |
|---------------------|--------------------------------------------------------|------------------------------|
| **Global**          | Solo del mismo dominio                                 | Cualquier dominio del bosque |
| **Universal**       | Cualquier dominio del bosque                           | Cualquier dominio del bosque |
| **Domain Local**    | Cualquier dominio del bosque                           | Solo en su propio dominio    |

También hay reglas de anidamiento entre tipos de grupos.

## Cómo jugar

1. Abre `index.html` en el navegador (o usa GitHub Pages cuando esté activado).
2. Explora el bosque expandiendo dominios y Unidades Organizativas.
3. Inspecciona las propiedades de los grupos (ámbito, tipo, miembros).
4. Cuando creas haber encontrado el grupo incorrecto, selecciónalo y pulsa **"Acusar este grupo"**.
5. El juego te dirá si acertaste o no (y te dará pistas si fallas varias veces).

## Estructura del proyecto

```
bosque-ad-minijuego/
├── index.html          # Página principal
├── css/
│   └── style.css      # Estilos
├── js/
│   ├── data.js        # Datos del bosque (dominios, UOs, grupos)
│   └── app.js         # Lógica del juego
└── README.md
```

## Autor

Proyecto de prácticas - UD2 Gestión de dominios en redes Windows
