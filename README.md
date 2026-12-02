# Pruebas automatizadas con Selenium - Gestión de Inventario

Este proyecto es la Tarea 4 de pruebas automatizadas, contiene las pruebas que hicieron con Selenium WebDriver en JavaScript en la aplicación de gestión de inventario, las pruebas están hechas en código,por lo cual, no se usó Selenium IDE.

## Sobre la aplicación

La aplicación es un inventario de productos hecho con HTML, CSS y JavaScript, y guarda los datos en el localStorage del navegador. Tiene un login y un CRUD donde se pueden registrar, consultar, buscar, editar y eliminar productos. Cada producto tiene nombre, categoría, precio y cantidad.

Para entrar se usa el usuario admin con la contraseña Admin123.

## Historias de usuario

Son 5 historias y cada una tiene su archivo de pruebas dentro de la carpeta tests:

-HU-01 Inicio de sesión: hu01-login.test.js
-HU-02 Registrar producto: hu02-crear.test.js
-HU-03 Consultar y buscar productos: hu03-listar-buscar.test.js
-HU-04 Editar producto: hu04-editar.test.js
-HU-05 Eliminar producto: hu05-eliminar.test.js

En cada historia hay pruebas de camino feliz, pruebas negativas y pruebas de límites dando un total de 29 pruebas.

## Lo que se usó

-Selenium WebDriver para controlar Google Chrome
-Mocha para organizar y ejecutar las pruebas
-Mochawesome para generar el reporte en HTML
-Node.js

## Cómo ejecutar las pruebas

Hay que tener instalado Node.js y Google Chrome, la carpeta de la aplicación (app) tiene que estar al lado de esta carpeta (pruebas), porque las pruebas la buscan ahí.

Primero se instalan las dependencias:

    npm install

Después se ejecutan las pruebas:

    npm test

Mientras corren se abre Chrome y hace todo solo, así que es mejor no tocar la ventana. 


## Reporte y capturas

Cuando terminan las pruebas se crea la carpeta reports, ahí está el archivo reporte.html, que muestra cuáles pruebas pasaron y cuáles fallaron, cuánto tardó cada una y una captura de pantalla de cada escenario. 
Las capturas también se guardan sueltas en reports/screenshots.

En la última ejecución pasaron las 29 pruebas.

## Cómo está organizado

Los archivos de prueba están en la carpeta tests. Dentro de tests/support están los archivos que usan todas las pruebas:

-config.js tiene la configuración, como la dirección de la app y el usuario de prueba.

-datos.js tiene los productos de prueba y los mensajes que se esperan de la app.

-helpers.js tiene las funciones que se repiten, como abrir Chrome, iniciar sesión, llenar el formulario y tomar las capturas.

-hooks.js levanta la aplicación antes de las pruebas y la apaga al final.

-servidor.js es el servidor que sirve la aplicación durante las pruebas.

Antes de cada prueba se limpia el localStorage y se cargan los datos que esa prueba necesita, así ninguna prueba depende de lo que hizo la anterior.

