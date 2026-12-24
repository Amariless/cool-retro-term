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
import QtQuick.Controls
import QtQuick.Layouts

// One setting row: label, control chosen by param.type, and a reset button.
// The control is always driven by the current value (through Binding), so the reset
// button and changes made elsewhere update it.
RowLayout {
    id: row

    // An entry of config/sections.js.
    property var param: ({})
    readonly property var current: appSettings.getSetting(param.key)
    // Numbers from a slider can differ from the default by floating-point noise.
    readonly property bool atDefault: (typeof current === "number" && typeof param.default === "number")
                                      ? Math.abs(current - param.default) < 1e-6
                                      : current === param.default

    spacing: 10

    Label {
        id: label
        text: row.param.label
        Layout.preferredWidth: 170
        elide: Text.ElideRight
        verticalAlignment: Text.AlignVCenter

        HoverHandler { id: labelHover }
        ToolTip.visible: labelHover.hovered && row.param.hint !== undefined
        ToolTip.text: row.param.hint || ""
        ToolTip.delay: 400
    }

    Loader {
        Layout.fillWidth: true
        sourceComponent: row.param.type === "bool" ? boolControl
                       : row.param.type === "enum" ? enumControl
                       : row.param.type === "color" ? colorControl
                       : numberControl
    }

    ToolButton {
        text: qsTr("Reset")
        enabled: !row.atDefault
        onClicked: appSettings.setSetting(row.param.key, row.param.default)
    }

    function formatNumber(value) {
        var decimals = (row.param.step !== undefined && row.param.step >= 1) ? 0 : 2
        return Number(value).toFixed(decimals) + (row.param.unit ? " " + row.param.unit : "")
    }

    Component {
        id: numberControl
        RowLayout {
            Slider {
                id: slider
                Layout.fillWidth: true
                from: row.param.min
                to: row.param.max
                stepSize: row.param.step
                Binding {
                    target: slider
                    property: "value"
                    value: row.current
                    when: !slider.pressed
                }
                onMoved: appSettings.setSetting(row.param.key, value)
            }
            Label {
                text: row.formatNumber(row.current)
                Layout.preferredWidth: 80
                horizontalAlignment: Text.AlignRight
            }
        }
    }

    Component {
        id: boolControl
        Switch {
            id: toggle
            Binding {
                target: toggle
                property: "checked"
                value: row.current === true
            }
            onToggled: appSettings.setSetting(row.param.key, checked)
        }
    }

    Component {
        id: enumControl
        ComboBox {
            id: combo
            model: row.param.options
            Layout.fillWidth: true
            Binding {
                target: combo
                property: "currentIndex"
                value: row.current
                when: !combo.popup.visible
            }
            onActivated: function (index) { appSettings.setSetting(row.param.key, index) }
        }
    }

    Component {
        id: colorControl
        RowLayout {
            Rectangle {
                Layout.preferredWidth: 26
                Layout.preferredHeight: 26
                radius: 3
                color: row.current
                border.width: 1
                border.color: Qt.alpha(row.current, 0.5)
            }
            TextField {
                id: hexField
                Layout.fillWidth: true
                validator: RegularExpressionValidator { regularExpression: /#[0-9a-fA-F]{6}/ }
                Binding {
                    target: hexField
                    property: "text"
                    value: row.current
                    when: !hexField.activeFocus
                }
                onEditingFinished: {
                    if (/^#[0-9a-fA-F]{6}$/.test(text))
                        appSettings.setSetting(row.param.key, text)
                }
            }
        }
    }
}
