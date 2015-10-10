package utils

import java.io.File
import kotlin.dom.parseXml


fun main(args : Array<String>) {


    var xml = parseXml(File("/Users/ddcbenc/dev/projects/hackvt_2015/src/assets/isometricvehicles/Spritesheet/sheet_allCars.xml"))
    xml.getNextSibling()
    var textureAtlas = xml.getFirstChild()

    var textrues = textureAtlas.getChildNodes()


    for (id in 0..textrues.getLength()){
        var texture = textrues.item(id)
        var attributes = texture.getAttributes()
        if(attributes != null){

            var name = attributes.getNamedItem("name").getNodeValue().toLowerCase().replace(".png", "").replace("_", "-");
            var x    = attributes.getNamedItem("x").getNodeValue();
            var y     = attributes.getNamedItem("y").getNodeValue();
            var width = attributes.getNamedItem("width").getNodeValue();
            var height = attributes.getNamedItem("height").getNodeValue();

            var css = """
.$name {
    background: url(../assets/isometricvehicles/Spritesheet/sheet_allCars.png) no-repeat left -${x}px top -${y}px;
    width: ${width}px;
    height: ${height}px;
}"""

println(css)


        }

    }



}