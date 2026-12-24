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
import QtQuick
import QtQuick.Window
import QtQuick.Controls
import QtQuick.Effects

import "menus"

ApplicationWindow {
    id: terminalWindow

    width: 1024
    height: 768

    // Show the window once it is ready.
    Component.onCompleted: {
        visible = true
    }

    minimumWidth: 320
    minimumHeight: 240

    visible: false

    // Sin marco del sistema: la barra superior personalizada hace de título.
    flags: Qt.Window | Qt.FramelessWindowHint

    property bool fullscreen: false
    onFullscreenChanged: visibility = (fullscreen ? Window.FullScreen : Window.Windowed)

    function toggleMaximized() {
        visibility = (visibility === Window.Maximized) ? Window.Windowed : Window.Maximized
    }

    menuBar: WindowMenu { }

    property real normalizedWindowScale: 1024 / ((0.5 * width + 0.5 * height))

    color: "#00000000"

    // Esquinas redondeadas sin marco del sistema; al maximizar son cuadradas.
    readonly property bool windowed: visibility === Window.Windowed
    readonly property real cornerRadius: windowed ? 14 : 0

    // El contenido se recorta con la misma forma redondeada que el borde.
    contentItem.layer.enabled: true
    contentItem.layer.effect: MultiEffect {
        maskEnabled: true
        maskSource: cornerMask
        maskThresholdMin: 0.5
        maskSpreadAtMin: 1.0
    }
    Item {
        id: cornerMask
        anchors.fill: parent
        visible: false
        layer.enabled: true
        Rectangle {
            anchors.fill: parent
            radius: terminalWindow.cornerRadius
            color: "white"
        }
    }

    title: terminalTabs.currentTitle

    Action {
        id: fullscreenAction
        text: qsTr("Fullscreen")
        enabled: !appSettings.isMacOS
        shortcut: StandardKey.FullScreen
        onTriggered: fullscreen = !fullscreen
        checkable: true
        checked: fullscreen
    }
    Action {
        id: newWindowAction
        text: qsTr("New Window")
        shortcut: appSettings.isMacOS ? "Meta+N" : "Ctrl+Shift+N"
        onTriggered: appRoot.createWindow()
    }
    Action {
        id: quitAction
        text: qsTr("Quit")
        shortcut: appSettings.isMacOS ? StandardKey.Close : "Ctrl+Shift+Q"
        onTriggered: terminalWindow.close()
    }
    Action {
        id: showsettingsAction
        text: qsTr("Settings")
        onTriggered: {
            settingsWindow.show()
            settingsWindow.requestActivate()
            settingsWindow.raise()
        }
    }
    Action {
        id: showconfigAction
        text: qsTr("Configuration…")
        shortcut: appSettings.isMacOS ? "Meta+," : "Ctrl+,"
        onTriggered: {
            configWindow.show()
            configWindow.requestActivate()
            configWindow.raise()
        }
    }
    Action {
        id: copyAction
        text: qsTr("Copy")
        shortcut: appSettings.isMacOS ? StandardKey.Copy : "Ctrl+Shift+C"
    }
    Action {
        id: pasteAction
        text: qsTr("Paste")
        shortcut: appSettings.isMacOS ? StandardKey.Paste : "Ctrl+Shift+V"
    }
    Action {
        id: zoomIn
        text: qsTr("Zoom In")
        shortcut: StandardKey.ZoomIn
        onTriggered: appSettings.incrementScaling()
    }
    Action {
        id: zoomOut
        text: qsTr("Zoom Out")
        shortcut: StandardKey.ZoomOut
        onTriggered: appSettings.decrementScaling()
    }
    Action {
        id: showAboutAction
        text: qsTr("About")
        onTriggered: {
            aboutDialog.show()
            aboutDialog.requestActivate()
            aboutDialog.raise()
        }
    }
    Action {
        id: newTabAction
        text: qsTr("New Tab")
        shortcut: appSettings.isMacOS ? "Meta+T" : "Ctrl+Shift+T"
        onTriggered: terminalTabs.addTab()
    }
    Action {
        id: closeTabAction
        text: qsTr("Close Tab")
        shortcut: appSettings.isMacOS ? "Meta+W" : "Ctrl+Shift+W"
        onTriggered: terminalTabs.closeTab(terminalTabs.currentIndex)
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+1" : "Alt+1"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 0) terminalTabs.currentIndex = 0
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+2" : "Alt+2"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 1) terminalTabs.currentIndex = 1
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+3" : "Alt+3"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 2) terminalTabs.currentIndex = 2
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+4" : "Alt+4"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 3) terminalTabs.currentIndex = 3
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+5" : "Alt+5"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 4) terminalTabs.currentIndex = 4
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+6" : "Alt+6"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 5) terminalTabs.currentIndex = 5
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+7" : "Alt+7"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 6) terminalTabs.currentIndex = 6
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+8" : "Alt+8"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 7) terminalTabs.currentIndex = 7
    }
    Shortcut {
        sequence: appSettings.isMacOS ? "Meta+9" : "Alt+9"
        context: Qt.WindowShortcut
        onActivated: if (terminalTabs.count > 8) terminalTabs.currentIndex = 8
    }
    TerminalTabs {
        id: terminalTabs
        width: parent.width
        height: (parent.height + Math.abs(y))
    }
    Loader {
        anchors.centerIn: parent
        active: appSettings.showTerminalSize
        sourceComponent: SizeOverlay {
            z: 3
            terminalSize: terminalTabs.terminalSize
        }
    }
    // Borde fino de 1 px alrededor de la ventana, con las mismas esquinas redondeadas.
    Rectangle {
        anchors.fill: parent
        z: 20
        color: "transparent"
        radius: terminalWindow.cornerRadius
        border.width: 1
        border.color: Qt.alpha(appSettings.fontColor, 0.3)
        antialiasing: true
    }

    // Barra superior: arrastrar desde la franja de arriba; configuración a la izquierda y tres botones a la derecha.
    Item {
        id: dragBar
        z: 10
        anchors.top: parent.top
        anchors.left: parent.left
        anchors.right: parent.right
        height: 40

        // Los botones solo aparecen mientras el cursor está en la barra superior.
        HoverHandler { id: barHover }

        // Only the top edge drags the window. The rest of the bar belongs to the terminal,
        // so clicks on the tabs (which sit just below) reach them.
        MouseArea {
            anchors.top: parent.top
            anchors.left: parent.left
            anchors.right: parent.right
            height: 12
            acceptedButtons: Qt.LeftButton
            onPressed: terminalWindow.startSystemMove()
            onDoubleClicked: terminalWindow.toggleMaximized()
        }

        // Configuración: a la izquierda y con la misma aparición que los demás botones.
        Item {
            anchors.left: parent.left
            anchors.leftMargin: 10
            anchors.verticalCenter: parent.verticalCenter
            opacity: barHover.hovered ? 1.0 : 0.0
            Behavior on opacity { NumberAnimation { duration: 150 } }
            width: 12
            height: 12
            Column {
                anchors.centerIn: parent
                spacing: 2
                Repeater {
                    model: 3
                    Rectangle {
                        width: 12
                        height: 1
                        color: appSettings.fontColor
                        opacity: configArea.containsMouse ? 1.0 : 0.6
                    }
                }
            }
            MouseArea {
                id: configArea
                anchors.fill: parent
                hoverEnabled: true
                cursorShape: Qt.PointingHandCursor
                onClicked: showconfigAction.trigger()
            }
            ToolTip.visible: configArea.containsMouse
            ToolTip.delay: 500
            ToolTip.text: qsTr("Configuration (Ctrl+,)")
        }

        Row {
            anchors.right: parent.right
            anchors.rightMargin: 10
            anchors.verticalCenter: parent.verticalCenter
            spacing: 12

            // Minimizar
            Item {
                opacity: barHover.hovered ? 1.0 : 0.0
                Behavior on opacity { NumberAnimation { duration: 150 } }
                width: 12
                height: 12
                Rectangle {
                    anchors.verticalCenter: parent.verticalCenter
                    anchors.horizontalCenter: parent.horizontalCenter
                    width: 9
                    height: 1
                    color: appSettings.fontColor
                    opacity: minArea.containsMouse ? 1.0 : 0.55
                }
                MouseArea {
                    id: minArea
                    anchors.fill: parent
                    hoverEnabled: true
                    onClicked: terminalWindow.showMinimized()
                }
            }

            // Maximizar / restaurar
            Item {
                opacity: barHover.hovered ? 1.0 : 0.0
                Behavior on opacity { NumberAnimation { duration: 150 } }
                width: 12
                height: 12
                Rectangle {
                    anchors.centerIn: parent
                    width: 9
                    height: 9
                    color: "transparent"
                    border.color: appSettings.fontColor
                    border.width: 1
                    opacity: maxArea.containsMouse ? 1.0 : 0.55
                }
                MouseArea {
                    id: maxArea
                    anchors.fill: parent
                    hoverEnabled: true
                    onClicked: terminalWindow.toggleMaximized()
                }
            }

            // Cerrar
            Item {
                opacity: barHover.hovered ? 1.0 : 0.0
                Behavior on opacity { NumberAnimation { duration: 150 } }
                width: 12
                height: 12
                Rectangle {
                    anchors.centerIn: parent
                    width: 12
                    height: 1
                    rotation: 45
                    color: appSettings.fontColor
                    opacity: closeArea.containsMouse ? 1.0 : 0.55
                }
                Rectangle {
                    anchors.centerIn: parent
                    width: 12
                    height: 1
                    rotation: -45
                    color: appSettings.fontColor
                    opacity: closeArea.containsMouse ? 1.0 : 0.55
                }
                MouseArea {
                    id: closeArea
                    anchors.fill: parent
                    hoverEnabled: true
                    onClicked: terminalWindow.close()
                }
            }
        }
    }

    // Reescalado: al no tener marco, el sistema no ofrece bordes; estas zonas llaman a startSystemResize.
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.left: parent.left; anchors.top: parent.top
        width: 12; height: 12
        hoverEnabled: true; cursorShape: Qt.SizeFDiagCursor
        onPressed: terminalWindow.startSystemResize(Qt.LeftEdge | Qt.TopEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.right: parent.right; anchors.top: parent.top
        width: 12; height: 12
        hoverEnabled: true; cursorShape: Qt.SizeBDiagCursor
        onPressed: terminalWindow.startSystemResize(Qt.RightEdge | Qt.TopEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.left: parent.left; anchors.bottom: parent.bottom
        width: 12; height: 12
        hoverEnabled: true; cursorShape: Qt.SizeBDiagCursor
        onPressed: terminalWindow.startSystemResize(Qt.LeftEdge | Qt.BottomEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.right: parent.right; anchors.bottom: parent.bottom
        width: 12; height: 12
        hoverEnabled: true; cursorShape: Qt.SizeFDiagCursor
        onPressed: terminalWindow.startSystemResize(Qt.RightEdge | Qt.BottomEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.left: parent.left; anchors.right: parent.right; anchors.top: parent.top
        anchors.leftMargin: 12; anchors.rightMargin: 12
        height: 6
        hoverEnabled: true; cursorShape: Qt.SizeVerCursor
        onPressed: terminalWindow.startSystemResize(Qt.TopEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.left: parent.left; anchors.right: parent.right; anchors.bottom: parent.bottom
        anchors.leftMargin: 12; anchors.rightMargin: 12
        height: 6
        hoverEnabled: true; cursorShape: Qt.SizeVerCursor
        onPressed: terminalWindow.startSystemResize(Qt.BottomEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.left: parent.left; anchors.top: parent.top; anchors.bottom: parent.bottom
        anchors.topMargin: 12; anchors.bottomMargin: 12
        width: 6
        hoverEnabled: true; cursorShape: Qt.SizeHorCursor
        onPressed: terminalWindow.startSystemResize(Qt.LeftEdge)
    }
    MouseArea {
        z: 40; visible: terminalWindow.windowed
        anchors.right: parent.right; anchors.top: parent.top; anchors.bottom: parent.bottom
        anchors.topMargin: 12; anchors.bottomMargin: 12
        width: 6
        hoverEnabled: true; cursorShape: Qt.SizeHorCursor
        onPressed: terminalWindow.startSystemResize(Qt.RightEdge)
    }

    onClosing: {
        appRoot.closeWindow(terminalWindow)
    }
}
