/*******************************************************************************
* Copyright (c) 2013-2021 "Filippo Scognamiglio"
* https://github.com/Swordfish90/cool-retro-term
*
* This file is part of cool-retro-term.
*
* cool-retro-term is free software: you can redistribute it and/or modify
* it under the terms of the GNU General Public License as published by
* the Free Software Foundation, either version 3 of the License, or
* (at your option) any later version.
*
* This program is distributed in the hope that it will be useful,
* but WITHOUT ANY WARRANTY; without even the implied warranty of
* MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
* GNU General Public License for more details.
*
* You should have received a copy of the GNU General Public License
* along with this program.  If not, see <http://www.gnu.org/licenses/>.
*******************************************************************************/

import QtQuick 2.2
import QtQuick.Controls 2.0

import QMLTermWidget 2.0

import "menus"
import "utils.js" as Utils
import "tabtitle.js" as TabTitle

Item{
    id: terminalContainer
    signal sessionFinished()

    property size virtualResolution: Qt.size(kterminal.totalWidth, kterminal.totalHeight)
    property alias mainTerminal: kterminal

    property ShaderEffectSource mainSource: kterminalSource
    property BurnInEffect burnInEffect: burnInEffect
    property real fontWidth: 1.0
    property real screenScaling: 1.0
    property real scaleTexture: 1.0
    property alias title: ksession.title
    property alias kterminal: kterminal
    property bool isActive: false

    // Pestañas dibujadas dentro de la pantalla: entran en la textura del shader CRT.
    property var tabModel: null
    property int tabCurrent: 0
    // La barra siempre ocupa una fila de celda en la parte superior.
    readonly property int tabBarHeight: Math.ceil(kterminal.fontMetrics.height)
    signal tabSelected(int tab)
    signal tabClosed(int tab)
    signal tabAdded()
    signal tabMoved(int fromTab, int toTab)
    // Pestaña que se está arrastrando (-1 si ninguna) y la geometría del arrastre en coordenadas de kterminal.
    property int dragTab: -1
    property real dragPointerX: 0
    property real dragGrabX: 0
    // Espacio para las pestañas: la barra de "+" queda siempre a la derecha.
    readonly property real tabsAvailable: kterminal.width - kterminal.fontMetrics.width - addText.implicitWidth
    readonly property real tabSlot: tabsAvailable / Math.max(1, tabModel ? tabModel.count : 1)

    property size terminalSize: kterminal.terminalSize
    property size fontMetrics: kterminal.fontMetrics

    // Manage copy and paste
    Connections {
        target: copyAction

        onTriggered: {
            if (terminalContainer.isActive) {
                kterminal.copyClipboard()
            }
        }
    }
    Connections {
        target: pasteAction

        onTriggered: {
            if (terminalContainer.isActive) {
                kterminal.pasteClipboard()
            }
        }
    }

    //When settings are updated sources need to be redrawn.
    Connections {
        target: appSettings

        onFontScalingChanged: {
            terminalContainer.updateSources()
        }

        onFontWidthChanged: {
            terminalContainer.updateSources()
        }
    }
    Connections {
        target: terminalContainer

        onWidthChanged: {
            terminalContainer.updateSources()
        }

        onHeightChanged: {
            terminalContainer.updateSources()
        }
    }

    function updateSources() {
        kterminal.update()
    }

    // Qué hay bajo x en la barra (coordenadas de kterminal): {kind, tab} o null.
    // kind es "select", "close" o "add".
    // Usa posiciones de diseño (sin transformaciones), para que la pestaña arrastrada no falsee el cruce.
    function tabHitAt(x) {
        for (var i = 0; i < tabRepeater.count; ++i) {
            var item = tabRepeater.itemAt(i)
            var left = tabLabels.x + item.x
            if (x < left || x >= left + item.width)
                continue
            return { kind: x >= left + item.closeX ? "close" : "select", tab: i }
        }
        var add = tabLabels.x + addTabLabel.x
        if (x >= add && x < add + addTabLabel.width)
            return { kind: "add", tab: -1 }
        return null
    }

    // Interpreta un clic en la barra de pestañas (x en coordenadas de kterminal).
    // La pestaña se elige al soltar (endTabDrag): si se eligiera al pulsar, este terminal quedaría
    // oculto, perdería el ratón y no se podría arrastrar una pestaña inactiva.
    function handleTabClick(x) {
        var hit = tabHitAt(x)
        if (!hit)
            return
        if (hit.kind === "close") {
            tabClosed(hit.tab)
        } else if (hit.kind === "select") {
            dragTab = hit.tab
            // Distancia entre el puntero y el borde izquierdo de la pestaña: se mantiene al arrastrar.
            dragGrabX = x - (tabLabels.x + tabRepeater.itemAt(hit.tab).x)
            dragPointerX = x
        } else {
            tabAdded()
        }
    }

    function endTabDrag() {
        if (dragTab < 0)
            return
        var tab = dragTab
        dragTab = -1
        tabSelected(tab)
    }

    // Arrastrar una pestaña sobre otra la coloca en su posición (x en coordenadas de kterminal).
    function dragTabTo(x) {
        if (dragTab < 0)
            return
        dragPointerX = x
        var hit = tabHitAt(x)
        if (hit && hit.kind !== "add" && hit.tab !== dragTab) {
            tabMoved(dragTab, hit.tab)
            dragTab = hit.tab
        }
    }

    QMLTermWidget {
        id: kterminal

        property int textureResolutionScale: appSettings.lowResolutionFont ? Screen.devicePixelRatio : 1
        property int margin: appSettings.margin / screenScaling
        property int totalWidth: Math.floor(parent.width / (screenScaling * fontWidth))
        property int totalHeight: Math.floor(parent.height / screenScaling)

        property int rawWidth: totalWidth - 2 * margin
        property int rawHeight: totalHeight - 2 * margin - terminalContainer.tabBarHeight

        textureSize: Qt.size(width / textureResolutionScale, height / textureResolutionScale)

        width: ensureMultiple(rawWidth, Screen.devicePixelRatio)
        height: ensureMultiple(rawHeight, Screen.devicePixelRatio)

        // El terminal baja una fila para dejar sitio a la barra de pestañas.
        y: terminalContainer.tabBarHeight

        /** Ensure size is a multiple of factor. This is needed for pixel perfect scaling on highdpi screens. */
        function ensureMultiple(size, factor) {
            return Math.round(size / factor) * factor;
        }

        fullCursorHeight: true
        blinkingCursor: appSettings.blinkingCursor

        colorScheme: "cool-retro-term"

        session: QMLTermSession {
            id: ksession

            onFinished: {
                terminalContainer.sessionFinished()
            }
        }

        // Barra de pestañas: es hija del terminal, así que el shader CRT la dibuja como al resto del texto.
        // Queda por encima del área del terminal (y < 0 en coordenadas de kterminal).
        Item {
            id: tabStrip
            x: 0
            y: -terminalContainer.tabBarHeight
            width: kterminal.width
            height: terminalContainer.tabBarHeight

            Rectangle {
                anchors.fill: parent
                color: appSettings.backgroundColor
            }

            Row {
                id: tabLabels
                anchors.verticalCenter: parent.verticalCenter
                x: kterminal.fontMetrics.width
                spacing: 0

                // Las pestañas vecinas se deslizan para dejar sitio a la que se arrastra.
                move: Transition {
                    NumberAnimation { properties: "x"; duration: 150; easing.type: Easing.OutCubic }
                }

                Repeater {
                    id: tabRepeater
                    model: terminalContainer.tabModel

                    Rectangle {
                        id: tabLabel
                        required property int index
                        required property string title
                        readonly property bool current: index === terminalContainer.tabCurrent
                        // Zona de la × (en coordenadas de la pestaña), usada para detectar el clic de cierre.
                        readonly property real closeX: closeText.x
                        readonly property color textColor: current ? appSettings.backgroundColor : appSettings.fontColor
                        readonly property color fillColor: current ? appSettings.fontColor : appSettings.backgroundColor
                        // Primeras palabras del título; el resto se desvanece.
                        readonly property var shortTitle: TabTitle.shorten(title !== "" ? title : "shell")

                        height: tabStrip.height
                        // Cada pestaña toma su ancho natural, o un reparto igual si no caben todas.
                        width: Math.max(closeText.implicitWidth + 2 * kterminal.fontMetrics.width,
                                        Math.min(titleText.implicitWidth + closeText.implicitWidth, terminalContainer.tabSlot))
                        color: fillColor

                        // La pestaña arrastrada sigue al puntero por encima de las demás.
                        readonly property bool dragged: terminalContainer.dragTab === index
                        z: dragged ? 1 : 0
                        transform: Translate {
                            x: tabLabel.dragged
                               ? (terminalContainer.dragPointerX - terminalContainer.dragGrabX - tabLabels.x) - tabLabel.x
                               : 0
                        }

                        Text {
                            id: titleText
                            x: 0
                            width: tabLabel.width - closeText.implicitWidth
                            clip: true
                            textFormat: Text.PlainText
                            anchors.verticalCenter: parent.verticalCenter
                            text: " " + tabLabel.shortTitle.text
                            font: kterminal.font
                            color: tabLabel.textColor
                        }
                        Rectangle {
                            // El corte del título se funde con el color de la pestaña.
                            visible: tabLabel.shortTitle.faded || titleText.implicitWidth > titleText.width + 1
                            anchors.right: titleText.right
                            width: Math.min(titleText.width, 4 * kterminal.fontMetrics.width)
                            height: parent.height
                            gradient: Gradient {
                                orientation: Gradient.Horizontal
                                GradientStop { position: 0.0; color: Qt.alpha(tabLabel.fillColor, 0) }
                                GradientStop { position: 1.0; color: tabLabel.fillColor }
                            }
                        }
                        Text {
                            id: closeText
                            x: tabLabel.width - closeText.implicitWidth
                            anchors.verticalCenter: parent.verticalCenter
                            text: " × "
                            font: kterminal.font
                            color: tabLabel.textColor
                        }
                    }
                }

                Rectangle {
                    id: addTabLabel
                    height: tabStrip.height
                    width: addText.implicitWidth
                    color: "transparent"

                    Text {
                        id: addText
                        anchors.centerIn: parent
                        text: " + "
                        font: kterminal.font
                        color: appSettings.fontColor
                    }
                }
            }
        }

        QMLTermScrollbar {
            id: kterminalScrollbar
            terminal: kterminal
            anchors.margins: width * 0.5
            width: terminal.fontMetrics.width * 0.75
            Rectangle {
                anchors.fill: parent
                anchors.topMargin: 1
                anchors.bottomMargin: 1
                color: "white"
                opacity: 0.7
            }
        }

        function handleFontChanged(fontFamily, pixelSize, lineSpacing, screenScaling, fontWidth, fallbackFontFamily, lowResolutionFont) {
            kterminal.lineSpacing = lineSpacing;
            kterminal.antialiasText = !lowResolutionFont;
            kterminal.smooth = !lowResolutionFont;
            kterminal.enableBold = !lowResolutionFont;
            kterminal.enableItalic = !lowResolutionFont;

            kterminal.font = Qt.font({
                family: fontFamily,
                pixelSize: pixelSize
            });

            terminalContainer.fontWidth = fontWidth;
            terminalContainer.screenScaling = screenScaling;
            scaleTexture = Math.max(1.0, Math.floor(screenScaling * appSettings.windowScaling));
        }

        Connections {
            target: appSettings

            onWindowScalingChanged: {
                scaleTexture = Math.max(1.0, Math.floor(terminalContainer.screenScaling * appSettings.windowScaling));
            }
        }

        function startSession() {
            // Retrieve the variable set in main.cpp if arguments are passed.
            if (defaultCmd) {
                ksession.setShellProgram(defaultCmd);
                // Sin argumentos extra, defaultCmdArgs llega como undefined y setArgs lanza excepción
                // antes de startShellProgram(): la terminal queda muda y el borrado imprime ^H.
                ksession.setArgs(defaultCmdArgs ? defaultCmdArgs : []);
            } else if (appSettings.useCustomCommand) {
                var args = Utils.tokenizeCommandLine(appSettings.customCommand);
                ksession.setShellProgram(args[0]);
                ksession.setArgs(args.slice(1));
            } else if (!defaultCmd && appSettings.isMacOS) {
                // OSX Requires the following default parameters for auto login.
                ksession.setArgs(["-i", "-l"]);
            }

            if (workdir)
                ksession.initialWorkingDirectory = workdir;

            ksession.startShellProgram();
            forceActiveFocus();
        }
        Component.onCompleted: {
            appSettings.fontManager.terminalFontChanged.connect(handleFontChanged);
            appSettings.fontManager.refresh()
            startSession();
        }
        Component.onDestruction: {
            appSettings.fontManager.terminalFontChanged.disconnect(handleFontChanged);
        }
    }

    Component {
        id: shortContextMenu
        ShortContextMenu { }
    }

    Component {
        id: fullContextMenu
        FullContextMenu { }
    }

    Loader {
        id: menuLoader
        sourceComponent: (appSettings.isMacOS || (appSettings.showMenubar && !terminalWindow.fullscreen) ? shortContextMenu : fullContextMenu)
    }
    property alias contextmenu: menuLoader.item

    MouseArea {
        property real margin: appSettings.margin
        property real frameSize: appSettings.frameSize * terminalWindow.normalizedWindowScale

        acceptedButtons: Qt.LeftButton | Qt.MiddleButton | Qt.RightButton
        anchors.fill: parent
        // Con hover activo el cursor reacciona al puntero; ver cursorAt().
        hoverEnabled: true
        property real hoverX: -1
        property real hoverY: -1
        cursorShape: cursorAt(hoverX, hoverY)
        onWheel: function(wheel) {
            if (wheel.modifiers & Qt.ControlModifier) {
               wheel.angleDelta.y > 0 ? zoomIn.trigger() : zoomOut.trigger();
            } else {
                var coord = correctDistortion(wheel.x, wheel.y);
                kterminal.simulateWheel(coord.x, coord.y, wheel.buttons, wheel.modifiers, wheel.angleDelta);
            }
        }
        onDoubleClicked: function(mouse) {
            var coord = correctDistortion(mouse.x, mouse.y);
            kterminal.simulateMouseDoubleClick(coord.x, coord.y, mouse.button, mouse.buttons, mouse.modifiers);
        }
        onPressed: function(mouse) {
            kterminal.forceActiveFocus()
            var strip = correctDistortion(mouse.x, mouse.y);
            if (strip.y < 0) {
                if (mouse.button == Qt.LeftButton)
                    terminalContainer.handleTabClick(strip.x);
                return;
            }
            if ((!kterminal.terminalUsesMouse || mouse.modifiers & Qt.ShiftModifier) && mouse.button == Qt.RightButton) {
                contextmenu.popup();
            } else {
                var coord = correctDistortion(mouse.x, mouse.y);
                // Un clic que empieza en el marco (p. ej. al redimensionar) no debe crear selección.
                pressStartedInside = insideTerminal(coord);
                if (pressStartedInside)
                    kterminal.simulateMousePress(coord.x, coord.y, mouse.button, mouse.buttons, mouse.modifiers)
            }
        }
        onReleased: function(mouse) {
            if (mouse.button === Qt.LeftButton)
                terminalContainer.endTabDrag();
            var coord = correctDistortion(mouse.x, mouse.y);
            if (pressStartedInside || mouse.buttons === 0) {
                kterminal.simulateMouseRelease(coord.x, coord.y, mouse.button, mouse.buttons, mouse.modifiers);
            }
            if (mouse.buttons === 0)
                pressStartedInside = false;
        }
        onPositionChanged: function(mouse) {
            hoverX = mouse.x;
            hoverY = mouse.y;
            if (terminalContainer.dragTab >= 0 && (mouse.buttons & Qt.LeftButton)) {
                terminalContainer.dragTabTo(correctDistortion(mouse.x, mouse.y).x);
                return;
            }
            // Sin botones solo es hover: no se envía al terminal.
            if (mouse.buttons === 0)
                return;
            if (mouse.buttons !== 0 && !pressStartedInside)
                return;
            var coord = correctDistortion(mouse.x, mouse.y);
            kterminal.simulateMouseMove(coord.x, coord.y, mouse.button, mouse.buttons, mouse.modifiers);
        }

        onCanceled: {
            terminalContainer.dragTab = -1;
            pressStartedInside = false;
        }

        property bool pressStartedInside: false

        // Cursor según lo que hay debajo: mano en pestañas, × y +; flecha en la barra vacía; texto en el terminal.
        function cursorAt(x, y) {
            var c = correctDistortion(x, y);
            if (c.y < 0)
                return tabHitAt(c.x) ? Qt.PointingHandCursor : Qt.ArrowCursor;
            return kterminal.terminalUsesMouse ? Qt.ArrowCursor : Qt.IBeamCursor;
        }

        function insideTerminal(coord) {
            return coord.x >= 0 && coord.x <= kterminal.totalWidth
                && coord.y >= 0 && coord.y <= kterminal.totalHeight;
        }

        function correctDistortion(x, y) {
            x = (x - margin) / width;
            y = (y - margin) / height;

            x = x * (1 + frameSize * 2) - frameSize;
            y = y * (1 + frameSize * 2) - frameSize;

            var cc = Qt.size(0.5 - x, 0.5 - y);
            var distortion = (cc.height * cc.height + cc.width * cc.width)
                    * appSettings.screenCurvature * appSettings.screenCurvatureSize
                    * terminalWindow.normalizedWindowScale;

            // Y se devuelve en coordenadas de kterminal: la barra de pestañas queda con y < 0.
            return Qt.point((x - cc.width  * (1+distortion) * distortion) * (kterminal.totalWidth),
                           (y - cc.height * (1+distortion) * distortion) * (kterminal.totalHeight) - terminalContainer.tabBarHeight)
        }
    }
    ShaderEffectSource{
        id: kterminalSource
        sourceItem: kterminal
        hideSource: true
        wrapMode: ShaderEffectSource.Repeat
        visible: false
        textureSize: Qt.size(kterminal.totalWidth * scaleTexture, kterminal.totalHeight * scaleTexture)
        sourceRect: Qt.rect(-kterminal.margin, -kterminal.margin - terminalContainer.tabBarHeight, kterminal.totalWidth, kterminal.totalHeight)
    }

    Item {
        id: burnInContainer

        property int burnInScaling: scaleTexture * appSettings.burnInQuality

        width: Math.round(appSettings.lowResolutionFont
               ? kterminal.totalWidth * Math.max(1, burnInScaling)
               : kterminal.totalWidth * scaleTexture * appSettings.burnInQuality)

        height: Math.round(appSettings.lowResolutionFont
                ? kterminal.totalHeight * Math.max(1, burnInScaling)
                : kterminal.totalHeight * scaleTexture * appSettings.burnInQuality)


        BurnInEffect {
            id: burnInEffect
        }
    }
}
