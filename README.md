# Expedición AD — El error en el bosque

Minijuego / reto para la asignatura **Sistemas Operativos en Red (SOR)** de SMR.
Unidad 2: Gestión de dominios en redes Windows (Directorios Activos, bosques, árboles, dominios, grupos, UO, controladores).

## Idea del reto

Los compañeros exploran un **bosque visual** de Active Directory. Cada dominio es un árbol en el mapa. Al entrar ven Unidades Organizativas, grupos y notas técnicas.

Hay **una sola configuración incorrecta**. El resto es correcto a propósito (incluidas cosas que suenan dudosas pero son válidas).

- No hay pistas que digan dónde está el error.
- No se muestran las reglas de ámbito.
- Hay que haber atendido en clase (y/o estudiado las prácticas 2 y 3) para detectarlo.

## Cómo jugar

1. Abre `index.html` en el navegador.
2. Entra en el bosque.
3. Haz clic en los árboles (dominios).
4. Revisa UOs, grupos y notas.
5. Cuando creas haber encontrado el error, márcalo.

Cada intento fallido cuenta. No hay ayuda automática.

## Estructura

```
bosque-ad-minijuego/
├── index.html
├── css/style.css
├── js/data.js      # Bosque + el error oculto
├── js/app.js       # Lógica de exploración
└── README.md
```

## Para quién prepara el reto

Diseñado para **pillar** a quien no domina:

- Ámbito de grupos (Global / Universal / Domain Local)
- Qué puede contener cada tipo de grupo
- Diferencia bosque / árbol / dominio
- UO vs grupo
- Controlador de dominio adicional vs dominio nuevo
- Papel del DNS al promover un DC

## Repo

https://github.com/Dario-cryptoduro/bosque-ad-minijuego
