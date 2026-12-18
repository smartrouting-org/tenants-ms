# Peticiones REST Client

Abrir los archivos `*.api.http` con la extensión **REST Client**
(`humao.rest-client`) y ejecutar cada petición mediante **Send Request**.

| Archivo            | Contenido                                                                |
| ------------------ | ------------------------------------------------------------------------ |
| `tenants.api.http` | Registro y listado de tenants                                            |
| `auth.api.http`    | Login de propietarios y usuarios, credenciales incorrectas y aislamiento |
| `users.api.http`   | Creación, listado, asignación de roles y baja lógica de usuarios         |
| `roles.api.http`   | Creación, listado, consulta por ID, actualización y baja lógica de roles |
| `docs.api.http`    | Swagger UI y documento OpenAPI                                           |

## Preparación

Desde la raíz del proyecto:

```bash
docker compose up -d --wait
npm run migrations:run
npm run start:dev
```

Los archivos apuntan a `http://localhost:5000` y al tenant `restclient_demo_a`.
Cada archivo declara sus variables al inicio; si cambiás nombres, credenciales
de prueba o puertos, mantené los valores consistentes entre archivos.

Para registrar tenants, REST Client pide la contraseña MySQL (`DB_PASSWORD` del
`.env` de la raíz). No es la contraseña del propietario del tenant. Se usa un
prompt porque `{{$dotenv ...}}` busca `.env` junto al archivo HTTP, y estos
archivos están en una subcarpeta.

## Orden del flujo completo

1. **Tenants:** ejecutar `createTenant`, `createOtherTenant`, `loginOwner` y
   `listTenants`.
2. **Roles:** ejecutar `loginOwner`, `listInitialRoles` y `createRole`.
3. **Usuarios:** ejecutar desde `loginOwner` hasta `invalidUser`, incluidos los
   logins auxiliares, la asignación del rol y el aislamiento entre tenants.
4. **Roles:** ejecutar `loginStaff`, `getRole`, `updateRole` y `unknownRole`.
5. **Auth:** ejecutar los logins y casos de error.
6. **Roles:** ejecutar `deleteRole`, `getInactiveRole` y `listActiveRoles`.
7. **Usuarios:** ejecutar `deleteUser`, `deleteStaff`, `listUsersAfterDeletion`
   y `deleteUserAgain`.

Las peticiones de **Docs** pueden ejecutarse en cualquier momento con la API
iniciada. Cada bloque indica su código HTTP esperado; los casos negativos
devuelven deliberadamente `400`, `401` o `404`.

## Tokens e IDs

REST Client guarda las respuestas de las peticiones nombradas por archivo.
Por eso los archivos de tenants, usuarios y roles incluyen logins auxiliares:
ejecutalos dentro del archivo que vas a usar. Los tokens, IDs de usuarios y el
ID del rol STAFF se extraen automáticamente de esas respuestas.

Los DELETE son bajas lógicas. No hay un endpoint para eliminar tenants.
Para repetir el registro completo, elegí nombres nuevos para los tenants y
correos nuevos para sus propietarios, actualizándolos en todos los archivos.
