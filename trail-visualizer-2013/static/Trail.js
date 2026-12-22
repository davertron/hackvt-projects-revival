var TrailView = voodoo.View.extend({
    load: function(){
        var material = new THREE.LineBasicMaterial({color: 0xFF0000, linewidth: 5});
        var geometry = new THREE.Geometry();
        var vertices = this.model.vertices;
        //var vectorArray = [];
        for(var i = 0; i < vertices.length; i++){
            geometry.vertices.push(new THREE.Vector3(vertices[i][0], 0.0 - vertices[i][1], vertices[i][2]));
            //vectorArray.push(new THREE.Vector3(vertices[i][0], vertices[i][1], vertices[i][2]));
        }
        //var spline = new THREE.SplineCurve3(vectorArray);
        //var geometry = new THREE.TubeGeometry(spline, 100, 3, 4, false, false);
        
        this.line = new THREE.Line(geometry, material);
        this.triggers.add(this.line);

        this.scene.add(this.line);
    },
    unload: function(){
        this.scene.remove();
        this.triggers.remove(this.line);
    },
    move: function(x, y, width, height, rotation){
        this.line.position.x = x + width / 2.0;
        this.line.position.y = y + height / 2.0;
        this.line.scale.x = width / 2.0;
        this.line.scale.y = height / 2.0;
        this.line.scale.z = 1;
        this.line.rotation.x = Math.PI / 1.5;
        this.line.rotation.z = rotation;
        this.dirty();
    }
});

var Trail = voodoo.Model.extend({
    name: 'Trail',
    viewType: TrailView,
    initialize: function(options){
        this.element = options.element;
        this.vertices = options.vertices;
        this.rotation = 0.0;
    },
    update: function(){
        var position = voodoo.utility.findAbsolutePosition(this.element);
        this.view.move(position.x, position.y, this.element.offsetWidth, this.element.offsetHeight, this.rotation);
    }
});
