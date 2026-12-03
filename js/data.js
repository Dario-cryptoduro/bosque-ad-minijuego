/**
 * Datos del bosque de Active Directory
 * 
 * Estructura:
 * - 1 bosque: empresa.local
 * - 3 árboles
 * - Varios dominios y Unidades Organizativas
 * - Mezcla de grupos Global / Universal / Domain Local
 *
 * ERROR INTENCIONAL:
 * El grupo "GG_Soporte_Central" (Global) del dominio empresa.local
 * tiene como miembro el grupo "GG_Tecnicos_Ventas" que pertenece
 * al dominio ventas.empresa.local.
 *
 * Un grupo Global SOLO puede contener usuarios y grupos del MISMO dominio.
 * Ese es el único error del bosque.
 */

const FOREST = {
  name: "empresa.local",
  type: "forest",
  description: "Bosque principal de la organización. Contiene tres árboles de dominio.",
  trees: [
    {
      id: "tree-root",
      name: "Árbol raíz",
      domains: [
        {
          id: "dom-empresa",
          name: "empresa.local",
          type: "domain",
          isRoot: true,
          description: "Dominio raíz del bosque. Contiene la configuración del bosque y el catálogo global principal.",
          ous: [
            {
              id: "ou-direccion",
              name: "Dirección",
              type: "ou",
              groups: [
                {
                  id: "g-dl-directivos",
                  name: "DL_Directivos",
                  type: "group",
                  scope: "DomainLocal",
                  groupType: "Security",
                  description: "Grupo local de dominio para aplicar permisos a recursos de dirección.",
                  members: [
                    { name: "GG_Gerencia", type: "group", domain: "empresa.local" },
                    { name: "UG_Directores", type: "group", domain: "empresa.local" }
                  ]
                },
                {
                  id: "g-gg-gerencia",
                  name: "GG_Gerencia",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Grupo global de gerentes del dominio raíz.",
                  members: [
                    { name: "ana.lopez", type: "user", domain: "empresa.local" },
                    { name: "carlos.ruiz", type: "user", domain: "empresa.local" }
                  ]
                }
              ]
            },
            {
              id: "ou-it",
              name: "IT",
              type: "ou",
              groups: [
                {
                  id: "g-ug-admins",
                  name: "UG_Admins_IT",
                  type: "group",
                  scope: "Universal",
                  groupType: "Security",
                  description: "Grupo universal de administradores de sistemas de todo el bosque.",
                  members: [
                    { name: "GG_Admins_Empresa", type: "group", domain: "empresa.local" },
                    { name: "GG_Admins_Ventas", type: "group", domain: "ventas.empresa.local" },
                    { name: "GG_Admins_Produccion", type: "group", domain: "produccion.empresa.local" }
                  ]
                },
                {
                  id: "g-gg-admins-empresa",
                  name: "GG_Admins_Empresa",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Administradores locales del dominio empresa.local.",
                  members: [
                    { name: "admin.it", type: "user", domain: "empresa.local" },
                    { name: "soporte.n1", type: "user", domain: "empresa.local" }
                  ]
                },
                {
                  id: "g-gg-soporte-central",
                  name: "GG_Soporte_Central",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Equipo de soporte de primer nivel del dominio central.",
                  members: [
                    { name: "soporte.n1", type: "user", domain: "empresa.local" },
                    { name: "soporte.n2", type: "user", domain: "empresa.local" },
                    // ⚠️ ESTE ES EL ERROR: un grupo Global no puede tener miembros de otro dominio
                    { name: "GG_Tecnicos_Ventas", type: "group", domain: "ventas.empresa.local" }
                  ],
                  isWrong: true,
                  wrongReason: "Un grupo Global solo puede contener usuarios y grupos del mismo dominio. GG_Tecnicos_Ventas pertenece a ventas.empresa.local."
                },
                {
                  id: "g-dl-servidores",
                  name: "DL_Acceso_Servidores",
                  type: "group",
                  scope: "DomainLocal",
                  groupType: "Security",
                  description: "Permisos de acceso a servidores del dominio raíz.",
                  members: [
                    { name: "UG_Admins_IT", type: "group", domain: "empresa.local" },
                    { name: "GG_Soporte_Central", type: "group", domain: "empresa.local" }
                  ]
                }
              ]
            },
            {
              id: "ou-rrhh",
              name: "RRHH",
              type: "ou",
              groups: [
                {
                  id: "g-gg-rrhh",
                  name: "GG_Personal_RRHH",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Personal del departamento de Recursos Humanos.",
                  members: [
                    { name: "maria.garcia", type: "user", domain: "empresa.local" },
                    { name: "pedro.sanchez", type: "user", domain: "empresa.local" }
                  ]
                },
                {
                  id: "g-ug-empleados",
                  name: "UG_Todos_Empleados",
                  type: "group",
                  scope: "Universal",
                  groupType: "Distribution",
                  description: "Lista de distribución de todos los empleados del bosque (correo).",
                  members: [
                    { name: "GG_Personal_RRHH", type: "group", domain: "empresa.local" },
                    { name: "GG_Comerciales", type: "group", domain: "ventas.empresa.local" },
                    { name: "GG_Operarios", type: "group", domain: "produccion.empresa.local" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "tree-ventas",
      name: "Árbol de Ventas",
      domains: [
        {
          id: "dom-ventas",
          name: "ventas.empresa.local",
          type: "domain",
          description: "Dominio del área comercial. Segundo árbol del bosque.",
          ous: [
            {
              id: "ou-comercial",
              name: "Comercial",
              type: "ou",
              groups: [
                {
                  id: "g-gg-comerciales",
                  name: "GG_Comerciales",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Equipo comercial del dominio de ventas.",
                  members: [
                    { name: "laura.martin", type: "user", domain: "ventas.empresa.local" },
                    { name: "javier.torres", type: "user", domain: "ventas.empresa.local" }
                  ]
                },
                {
                  id: "g-gg-tecnicos-ventas",
                  name: "GG_Tecnicos_Ventas",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Técnicos de soporte asignados al área de ventas.",
                  members: [
                    { name: "tec.ventas1", type: "user", domain: "ventas.empresa.local" },
                    { name: "tec.ventas2", type: "user", domain: "ventas.empresa.local" }
                  ]
                },
                {
                  id: "g-gg-admins-ventas",
                  name: "GG_Admins_Ventas",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Administradores del dominio ventas.empresa.local.",
                  members: [
                    { name: "admin.ventas", type: "user", domain: "ventas.empresa.local" }
                  ]
                },
                {
                  id: "g-dl-crm",
                  name: "DL_Acceso_CRM",
                  type: "group",
                  scope: "DomainLocal",
                  groupType: "Security",
                  description: "Permisos sobre la aplicación CRM (solo válido en este dominio).",
                  members: [
                    { name: "GG_Comerciales", type: "group", domain: "ventas.empresa.local" },
                    { name: "UG_Admins_IT", type: "group", domain: "empresa.local" }
                  ]
                }
              ]
            },
            {
              id: "ou-marketing",
              name: "Marketing",
              type: "ou",
              groups: [
                {
                  id: "g-gg-marketing",
                  name: "GG_Marketing",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Equipo de marketing.",
                  members: [
                    { name: "sofia.navarro", type: "user", domain: "ventas.empresa.local" }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: "dom-marketing",
          name: "marketing.empresa.local",
          type: "domain",
          description: "Dominio hijo del árbol de ventas dedicado exclusivamente a marketing digital.",
          ous: [
            {
              id: "ou-digital",
              name: "Digital",
              type: "ou",
              groups: [
                {
                  id: "g-gg-digital",
                  name: "GG_Equipo_Digital",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Especialistas en marketing digital.",
                  members: [
                    { name: "diego.fernandez", type: "user", domain: "marketing.empresa.local" },
                    { name: "elena.moreno", type: "user", domain: "marketing.empresa.local" }
                  ]
                },
                {
                  id: "g-dl-campanas",
                  name: "DL_Campanas",
                  type: "group",
                  scope: "DomainLocal",
                  groupType: "Security",
                  description: "Acceso a recursos de campañas publicitarias.",
                  members: [
                    { name: "GG_Equipo_Digital", type: "group", domain: "marketing.empresa.local" },
                    { name: "GG_Marketing", type: "group", domain: "ventas.empresa.local" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "tree-produccion",
      name: "Árbol de Producción",
      domains: [
        {
          id: "dom-produccion",
          name: "produccion.empresa.local",
          type: "domain",
          description: "Dominio de la planta de producción.",
          ous: [
            {
              id: "ou-planta",
              name: "Planta",
              type: "ou",
              groups: [
                {
                  id: "g-gg-operarios",
                  name: "GG_Operarios",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Operarios de la planta de producción.",
                  members: [
                    { name: "op.001", type: "user", domain: "produccion.empresa.local" },
                    { name: "op.002", type: "user", domain: "produccion.empresa.local" },
                    { name: "op.003", type: "user", domain: "produccion.empresa.local" }
                  ]
                },
                {
                  id: "g-gg-admins-prod",
                  name: "GG_Admins_Produccion",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Administradores del dominio de producción.",
                  members: [
                    { name: "admin.prod", type: "user", domain: "produccion.empresa.local" }
                  ]
                },
                {
                  id: "g-dl-maquinaria",
                  name: "DL_Control_Maquinaria",
                  type: "group",
                  scope: "DomainLocal",
                  groupType: "Security",
                  description: "Permisos sobre sistemas de control industrial.",
                  members: [
                    { name: "GG_Operarios", type: "group", domain: "produccion.empresa.local" },
                    { name: "UG_Admins_IT", type: "group", domain: "empresa.local" }
                  ]
                }
              ]
            }
          ]
        },
        {
          id: "dom-fabricacion",
          name: "fabricacion.produccion.empresa.local",
          type: "domain",
          description: "Subdominio de fabricación (hijo de produccion.empresa.local).",
          ous: [
            {
              id: "ou-lineas",
              name: "Líneas",
              type: "ou",
              groups: [
                {
                  id: "g-gg-linea1",
                  name: "GG_Linea_1",
                  type: "group",
                  scope: "Global",
                  groupType: "Security",
                  description: "Personal de la línea de producción 1.",
                  members: [
                    { name: "linea1.jefe", type: "user", domain: "fabricacion.produccion.empresa.local" }
                  ]
                },
                {
                  id: "g-ug-fabricacion",
                  name: "UG_Personal_Fabricacion",
                  type: "group",
                  scope: "Universal",
                  groupType: "Security",
                  description: "Agrupa personal de fabricación de varios dominios.",
                  members: [
                    { name: "GG_Linea_1", type: "group", domain: "fabricacion.produccion.empresa.local" },
                    { name: "GG_Operarios", type: "group", domain: "produccion.empresa.local" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

// ID del grupo incorrecto (para la lógica del juego)
const WRONG_GROUP_ID = "g-gg-soporte-central";
