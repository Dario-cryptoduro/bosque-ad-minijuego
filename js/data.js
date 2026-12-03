/**
 * Bosque de Active Directory — datos del juego
 *
 * ERROR REAL (el único que debe marcarse):
 * El grupo "GG_Soporte_Central" (ámbito Global) del dominio empresa.local
 * tiene como miembro el grupo "GG_Tecnicos_Ventas" de ventas.empresa.local.
 * Un grupo Global solo puede contener objetos del MISMO dominio.
 *
 * Además hay varias descripciones que SUENAN técnicas y son correctas,
 * y alguna que parece dudosa pero es verdadera, para confundir.
 * Solo quien haya atendido bien detectará el fallo de ámbito.
 */

const FOREST = {
  name: "empresa.local",
  domains: [
    // ========== DOMINIO RAÍZ ==========
    {
      id: "dom-empresa",
      name: "empresa.local",
      isRoot: true,
      treeLabel: "Árbol raíz",
      shortDesc: "Dominio raíz del bosque",
      info: {
        role: "Dominio raíz. Contiene la partición de configuración del bosque y el primer catálogo global.",
        functionalLevel: "Windows Server 2008",
        dns: "Servidor DNS integrado con Active Directory",
        note: "Al promover el primer controlador se creó el bosque y el árbol. El nombre del dominio raíz define el espacio de nombres del bosque."
      },
      ous: [
        {
          id: "ou-direccion",
          name: "Dirección",
          objects: [
            {
              id: "g-dl-directivos",
              name: "DL_Directivos",
              kind: "group",
              scope: "DomainLocal",
              groupType: "Security",
              description: "Grupo Domain Local usado para asignar permisos sobre recursos de la dirección en este dominio. Puede contener grupos de cualquier dominio del bosque.",
              members: [
                { name: "GG_Gerencia", kind: "group", domain: "empresa.local" },
                { name: "UG_Directores", kind: "group", domain: "empresa.local" }
              ]
            },
            {
              id: "g-gg-gerencia",
              name: "GG_Gerencia",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Grupo Global de gerentes. Solo contiene cuentas del dominio empresa.local.",
              members: [
                { name: "ana.lopez", kind: "user", domain: "empresa.local" },
                { name: "carlos.ruiz", kind: "user", domain: "empresa.local" }
              ]
            },
            {
              id: "g-ug-directores",
              name: "UG_Directores",
              kind: "group",
              scope: "Universal",
              groupType: "Security",
              description: "Grupo Universal de directores. Puede anidar grupos Global y Universal de cualquier dominio del bosque.",
              members: [
                { name: "GG_Gerencia", kind: "group", domain: "empresa.local" }
              ]
            }
          ]
        },
        {
          id: "ou-it",
          name: "IT",
          objects: [
            {
              id: "g-ug-admins",
              name: "UG_Admins_IT",
              kind: "group",
              scope: "Universal",
              groupType: "Security",
              description: "Administradores de sistemas a nivel de bosque. Agrupa los grupos Global de administradores de cada dominio.",
              members: [
                { name: "GG_Admins_Empresa", kind: "group", domain: "empresa.local" },
                { name: "GG_Admins_Ventas", kind: "group", domain: "ventas.empresa.local" },
                { name: "GG_Admins_Produccion", kind: "group", domain: "produccion.empresa.local" }
              ]
            },
            {
              id: "g-gg-admins-empresa",
              name: "GG_Admins_Empresa",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Administradores del dominio empresa.local. Ámbito Global: miembros únicamente de este dominio.",
              members: [
                { name: "admin.it", kind: "user", domain: "empresa.local" },
                { name: "soporte.n1", kind: "user", domain: "empresa.local" }
              ]
            },
            {
              id: "g-gg-soporte-central",
              name: "GG_Soporte_Central",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Equipo de soporte de primer nivel del dominio central. Gestiona incidencias de usuarios del dominio raíz y coordina con técnicos de otros dominios.",
              members: [
                { name: "soporte.n1", kind: "user", domain: "empresa.local" },
                { name: "soporte.n2", kind: "user", domain: "empresa.local" },
                { name: "GG_Tecnicos_Ventas", kind: "group", domain: "ventas.empresa.local" }
              ],
              // ESTE ES EL ERROR — no se muestra en la UI
              isError: true,
              errorExplain: "GG_Soporte_Central es un grupo Global y tiene como miembro a GG_Tecnicos_Ventas, que pertenece a otro dominio (ventas.empresa.local). Un grupo Global solo puede contener usuarios y grupos del mismo dominio."
            },
            {
              id: "g-dl-servidores",
              name: "DL_Acceso_Servidores",
              kind: "group",
              scope: "DomainLocal",
              groupType: "Security",
              description: "Permisos de acceso a servidores del dominio raíz. Domain Local: se usa solo para recursos de este dominio, pero puede tener miembros de todo el bosque.",
              members: [
                { name: "UG_Admins_IT", kind: "group", domain: "empresa.local" },
                { name: "GG_Soporte_Central", kind: "group", domain: "empresa.local" }
              ]
            },
            {
              id: "obj-dc-info",
              name: "Notas del controlador de dominio",
              kind: "note",
              description: "Este equipo es el primer controlador de dominio del bosque. Se instaló AD DS y se promovió con dcpromo. Se creó un dominio nuevo en un bosque nuevo. El servicio DNS se instaló junto con la promoción porque es necesario para la resolución de nombres y para unir clientes al dominio."
            }
          ]
        },
        {
          id: "ou-rrhh",
          name: "RRHH",
          objects: [
            {
              id: "g-gg-rrhh",
              name: "GG_Personal_RRHH",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Personal del departamento de Recursos Humanos.",
              members: [
                { name: "maria.garcia", kind: "user", domain: "empresa.local" },
                { name: "pedro.sanchez", kind: "user", domain: "empresa.local" }
              ]
            },
            {
              id: "g-ug-empleados",
              name: "UG_Todos_Empleados",
              kind: "group",
              scope: "Universal",
              groupType: "Distribution",
              description: "Lista de distribución (no de seguridad) con empleados de varios dominios del bosque. Útil para correo interno.",
              members: [
                { name: "GG_Personal_RRHH", kind: "group", domain: "empresa.local" },
                { name: "GG_Comerciales", kind: "group", domain: "ventas.empresa.local" },
                { name: "GG_Operarios", kind: "group", domain: "produccion.empresa.local" }
              ]
            },
            {
              id: "obj-ou-note",
              name: "Sobre Unidades Organizativas",
              kind: "note",
              description: "Las Unidades Organizativas permiten organizar usuarios, equipos y grupos dentro de un dominio y aplicar directivas de grupo (GPO). Un grupo NO es una Unidad Organizativa: el grupo agrupa cuentas para permisos o distribución; la UO es un contenedor de la estructura del dominio."
            }
          ]
        }
      ]
    },

    // ========== VENTAS ==========
    {
      id: "dom-ventas",
      name: "ventas.empresa.local",
      isRoot: false,
      treeLabel: "Árbol Ventas",
      shortDesc: "Dominio comercial",
      info: {
        role: "Dominio del área comercial. Pertenece a un segundo árbol del mismo bosque.",
        functionalLevel: "Windows Server 2008",
        dns: "Zona DNS delegada / integrada en AD",
        note: "Comparte el mismo esquema y la configuración del bosque con empresa.local. Existe confianza transitiva bidireccional entre dominios del bosque."
      },
      ous: [
        {
          id: "ou-comercial",
          name: "Comercial",
          objects: [
            {
              id: "g-gg-comerciales",
              name: "GG_Comerciales",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Equipo comercial. Grupo Global: solo miembros de ventas.empresa.local.",
              members: [
                { name: "laura.martin", kind: "user", domain: "ventas.empresa.local" },
                { name: "javier.torres", kind: "user", domain: "ventas.empresa.local" }
              ]
            },
            {
              id: "g-gg-tecnicos-ventas",
              name: "GG_Tecnicos_Ventas",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Técnicos de soporte asignados al área de ventas. Grupo Global válido de este dominio.",
              members: [
                { name: "tec.ventas1", kind: "user", domain: "ventas.empresa.local" },
                { name: "tec.ventas2", kind: "user", domain: "ventas.empresa.local" }
              ]
            },
            {
              id: "g-gg-admins-ventas",
              name: "GG_Admins_Ventas",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Administradores del dominio ventas.empresa.local.",
              members: [
                { name: "admin.ventas", kind: "user", domain: "ventas.empresa.local" }
              ]
            },
            {
              id: "g-dl-crm",
              name: "DL_Acceso_CRM",
              kind: "group",
              scope: "DomainLocal",
              groupType: "Security",
              description: "Permisos sobre la aplicación CRM. Domain Local: válido solo para recursos de este dominio. Incluye un grupo Universal del dominio raíz (permitido).",
              members: [
                { name: "GG_Comerciales", kind: "group", domain: "ventas.empresa.local" },
                { name: "UG_Admins_IT", kind: "group", domain: "empresa.local" }
              ]
            }
          ]
        },
        {
          id: "ou-marketing-ventas",
          name: "Marketing",
          objects: [
            {
              id: "g-gg-marketing",
              name: "GG_Marketing",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Equipo de marketing de este dominio.",
              members: [
                { name: "sofia.navarro", kind: "user", domain: "ventas.empresa.local" }
              ]
            }
          ]
        }
      ]
    },

    // ========== MARKETING (hijo) ==========
    {
      id: "dom-marketing",
      name: "marketing.empresa.local",
      isRoot: false,
      treeLabel: "Árbol Ventas",
      shortDesc: "Subdominio marketing",
      info: {
        role: "Dominio hijo dentro del árbol de ventas. Comparte espacio de nombres contiguo (marketing.empresa.local).",
        functionalLevel: "Windows Server 2008",
        dns: "Zona secundaria / integrada",
        note: "Al agregar un nuevo dominio a un árbol existente se añade un dominio hijo. El bosque sigue siendo el mismo; no se crea un bosque nuevo."
      },
      ous: [
        {
          id: "ou-digital",
          name: "Digital",
          objects: [
            {
              id: "g-gg-digital",
              name: "GG_Equipo_Digital",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Especialistas en marketing digital.",
              members: [
                { name: "diego.fernandez", kind: "user", domain: "marketing.empresa.local" },
                { name: "elena.moreno", kind: "user", domain: "marketing.empresa.local" }
              ]
            },
            {
              id: "g-dl-campanas",
              name: "DL_Campanas",
              kind: "group",
              scope: "DomainLocal",
              groupType: "Security",
              description: "Acceso a recursos de campañas. Incluye un Global del dominio padre (ventas), lo cual es correcto para Domain Local.",
              members: [
                { name: "GG_Equipo_Digital", kind: "group", domain: "marketing.empresa.local" },
                { name: "GG_Marketing", kind: "group", domain: "ventas.empresa.local" }
              ]
            },
            {
              id: "obj-tree-note",
              name: "Bosque vs árbol",
              kind: "note",
              description: "Un bosque puede contener varios árboles. Un árbol agrupa dominios con espacio de nombres contiguo. empresa.local y ventas.empresa.local pueden formar parte del mismo bosque aunque pertenezcan a árboles distintos. No es lo mismo un bosque que un árbol."
            }
          ]
        }
      ]
    },

    // ========== PRODUCCIÓN ==========
    {
      id: "dom-produccion",
      name: "produccion.empresa.local",
      isRoot: false,
      treeLabel: "Árbol Producción",
      shortDesc: "Dominio de planta",
      info: {
        role: "Dominio de la planta de producción. Tercer árbol del bosque.",
        functionalLevel: "Windows Server 2008",
        dns: "DNS integrado en AD",
        note: "Se puede instalar un controlador de dominio adicional en el mismo dominio para tolerancia a fallos y balanceo. Un DC adicional no crea un dominio nuevo; replica la base de datos del dominio existente."
      },
      ous: [
        {
          id: "ou-planta",
          name: "Planta",
          objects: [
            {
              id: "g-gg-operarios",
              name: "GG_Operarios",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Operarios de la planta.",
              members: [
                { name: "op.001", kind: "user", domain: "produccion.empresa.local" },
                { name: "op.002", kind: "user", domain: "produccion.empresa.local" },
                { name: "op.003", kind: "user", domain: "produccion.empresa.local" }
              ]
            },
            {
              id: "g-gg-admins-prod",
              name: "GG_Admins_Produccion",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Administradores del dominio de producción.",
              members: [
                { name: "admin.prod", kind: "user", domain: "produccion.empresa.local" }
              ]
            },
            {
              id: "g-dl-maquinaria",
              name: "DL_Control_Maquinaria",
              kind: "group",
              scope: "DomainLocal",
              groupType: "Security",
              description: "Permisos sobre sistemas de control industrial en este dominio.",
              members: [
                { name: "GG_Operarios", kind: "group", domain: "produccion.empresa.local" },
                { name: "UG_Admins_IT", kind: "group", domain: "empresa.local" }
              ]
            },
            {
              id: "obj-objects-note",
              name: "Objetos en Active Directory",
              kind: "note",
              description: "Los objetos habituales en el Directorio Activo son: usuarios, equipos, grupos y unidades organizativas. Cada objeto se identifica de forma única en el sistema (por ejemplo mediante GUID y, en muchos contextos, SID). La herramienta Usuarios y equipos de Active Directory administra objetos del dominio; Administración de equipos se centra más en el equipo local."
            }
          ]
        }
      ]
    },

    // ========== FABRICACIÓN (hijo) ==========
    {
      id: "dom-fabricacion",
      name: "fabricacion.produccion.empresa.local",
      isRoot: false,
      treeLabel: "Árbol Producción",
      shortDesc: "Subdominio fabricación",
      info: {
        role: "Subdominio de fabricación (hijo de produccion.empresa.local).",
        functionalLevel: "Windows Server 2008",
        dns: "Zona bajo produccion.empresa.local",
        note: "Al crear una nueva estructura de dominio se decide si se añade un dominio a un árbol existente o se crea un nuevo árbol en el mismo bosque."
      },
      ous: [
        {
          id: "ou-lineas",
          name: "Líneas",
          objects: [
            {
              id: "g-gg-linea1",
              name: "GG_Linea_1",
              kind: "group",
              scope: "Global",
              groupType: "Security",
              description: "Personal de la línea de producción 1.",
              members: [
                { name: "linea1.jefe", kind: "user", domain: "fabricacion.produccion.empresa.local" }
              ]
            },
            {
              id: "g-ug-fabricacion",
              name: "UG_Personal_Fabricacion",
              kind: "group",
              scope: "Universal",
              groupType: "Security",
              description: "Agrupa personal de fabricación de varios dominios del mismo bosque (Global de este dominio y Global de producción).",
              members: [
                { name: "GG_Linea_1", kind: "group", domain: "fabricacion.produccion.empresa.local" },
                { name: "GG_Operarios", kind: "group", domain: "produccion.empresa.local" }
              ]
            }
          ]
        }
      ]
    }
  ]
};

// ID del único objeto que debe marcarse como error
const ERROR_ID = "g-gg-soporte-central";
