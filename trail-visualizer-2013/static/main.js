var renderTrail = function(container, vertices){
    var camera, scene, renderer, splineCamera, cameraHelper, cameraEye;
    var text, plane;
    var targetRotation = 0;
    var targetRotationOnMouseDown = 0;
    var mouseX = 0;
    var mouseXOnMouseDown = 0;
    var windowHalfX = $(container).innerWidth() / 2;
    var windowHalfY = $(container).innerHeight() / 2;
    var binormal = new THREE.Vector3();
    var normal = new THREE.Vector3();

    var trailSpline = new THREE.SplineCurve3(_.map(vertices, function(v){
        return new THREE.Vector3(v[0], v[1], v[2]);
    }));

    var closed2 = false;
    var debug = false;
    var parent;
    var tube, tubeMesh;
    var animation = false, lookAhead = false;
    var scale;
    var showCameraHelper = false;

    function addTube() {
        var segments = 100;

        var radiusSegments = 5;

        if (tubeMesh) parent.remove(tubeMesh);

        tube = new THREE.TubeGeometry(trailSpline, segments, 10, radiusSegments, closed2, debug);

        addGeometry(tube, 0x69D267);
        setScale();
    }

    function setScale() {
        tubeMesh.scale.set( 0.15, 0.15, 0.15 );
        tubeMesh.rotation.x += Math.PI * 0.5;
        tubeMesh.rotation.y += Math.PI;
    }

    function addGeometry( geometry, color ) {
        // 3d shape
        tubeMesh = THREE.SceneUtils.createMultiMaterialObject( geometry, [
            new THREE.MeshLambertMaterial({
                color: color,
                opacity: geometry.debug ? 0.2 : 0.8,
                transparent: true
            }),
            new THREE.MeshBasicMaterial({
                color: 0x000000,
                opacity: 0.5,
                wireframe: true
        })]);

        if ( geometry.debug ) tubeMesh.add( geometry.debug );

        parent.add( tubeMesh );

    }

    function animateCamera( toggle ) {

        if ( toggle ) {

            animation = animation === false;
            document.getElementById('animation').value = 'Camera Spline Animation View: ' + (animation? 'ON': 'OFF');

        }

        lookAhead = true;
        showCameraHelper = true;

        //cameraHelper.visible = showCameraHelper;
        //cameraEye.visible = showCameraHelper;
    }


    init();
    animate();

    function init() {
        //
        camera = new THREE.PerspectiveCamera(50, $(container).innerWidth() / $(container).innerHeight(), 0.01, 1000);
        camera.position.set(0, 50, 400);

        scene = new THREE.Scene();

        var light = new THREE.DirectionalLight( 0xffffff );
        light.position.set( 0, 0, 1 );
        scene.add( light );

        parent = new THREE.Object3D();
        parent.position.y = 100;
        scene.add( parent );

        splineCamera = new THREE.PerspectiveCamera( 84, $(container).innerWidth() / $(container).innerHeight(), 0.01, 1000 );
        parent.add( splineCamera );

        cameraHelper = new THREE.CameraHelper( splineCamera );
        scene.add( cameraHelper );

        addTube();

        cameraEye = new THREE.Mesh( new THREE.SphereGeometry( 5 ), new THREE.MeshBasicMaterial( { color: 0xff0000} ) );
        parent.add( cameraEye );

        //cameraHelper.visible = showCameraHelper;
        //cameraEye.visible = showCameraHelper;

        //

        renderer = new THREE.WebGLRenderer( { antialias: true } );
        renderer.setSize( $(container).innerWidth(), $(container).innerHeight() );

        container.appendChild( renderer.domElement );

        renderer.domElement.addEventListener( 'mousedown', onDocumentMouseDown, false );
        renderer.domElement.addEventListener( 'touchstart', onDocumentTouchStart, false );
        renderer.domElement.addEventListener( 'touchmove', onDocumentTouchMove, false );

        //

        window.addEventListener( 'resize', onWindowResize, false );
    }

    function onWindowResize() {

        windowHalfX = $(container).innerWidth() / 2;
        windowHalfY = $(container).innerHeight() / 2;

        camera.aspect = $(container).innerWidth() / $(container).innerHeight();
        camera.updateProjectionMatrix();

        renderer.setSize( $(container).innerWidth(), $(container).innerHeight() );

    }

    //

    function onDocumentMouseDown(event) {

        event.preventDefault();

        renderer.domElement.addEventListener( 'mousemove', onDocumentMouseMove, false );
        renderer.domElement.addEventListener( 'mouseup', onDocumentMouseUp, false );
        renderer.domElement.addEventListener( 'mouseout', onDocumentMouseOut, false );

        mouseXOnMouseDown = event.clientX - windowHalfX;
        targetRotationOnMouseDown = targetRotation;

    }

    function onDocumentMouseMove(event) {

        mouseX = event.clientX - windowHalfX;

        targetRotation = targetRotationOnMouseDown + (mouseX - mouseXOnMouseDown) * 0.02;

    }

    function onDocumentMouseUp(event) {

        renderer.domElement.removeEventListener( 'mousemove', onDocumentMouseMove, false );
        renderer.domElement.removeEventListener( 'mouseup', onDocumentMouseUp, false );
        renderer.domElement.removeEventListener( 'mouseout', onDocumentMouseOut, false );

    }

    function onDocumentMouseOut(event) {

        renderer.domElement.removeEventListener( 'mousemove', onDocumentMouseMove, false );
        renderer.domElement.removeEventListener( 'mouseup', onDocumentMouseUp, false );
        renderer.domElement.removeEventListener( 'mouseout', onDocumentMouseOut, false );

    }

    function onDocumentTouchStart(event) {

        if (event.touches.length == 1) {

            event.preventDefault();

            mouseXOnMouseDown = event.touches[ 0 ].pageX - windowHalfX;
            targetRotationOnMouseDown = targetRotation;

        }

    }

    function onDocumentTouchMove(event) {

        if (event.touches.length == 1) {

            event.preventDefault();

            mouseX = event.touches[ 0 ].pageX - windowHalfX;
            targetRotation = targetRotationOnMouseDown + ( mouseX - mouseXOnMouseDown ) * 0.05;

        }

    }

    //

    function animate() {
        requestAnimationFrame( animate );
        render();
    }

    function render() {
        // Try Animate Camera Along Spline
        var time = Date.now();
        var looptime = 20 * 1000;
        var t = ( time % looptime ) / looptime;

        var pos = tube.path.getPointAt( t );
        pos.multiplyScalar( scale );

        // interpolation
        var segments = tube.tangents.length;
        var pickt = t * segments;
        var pick = Math.floor( pickt );
        var pickNext = ( pick + 1 ) % segments;

        binormal.subVectors( tube.binormals[ pickNext ], tube.binormals[ pick ] );
        binormal.multiplyScalar( pickt - pick ).add( tube.binormals[ pick ] );

        var dir = tube.path.getTangentAt( t );

        var offset = 15;

        normal.copy( binormal ).cross( dir );

        // We move on a offset on its binormal
        pos.add( normal.clone().multiplyScalar( offset ) );

        splineCamera.position = pos;
        cameraEye.position = pos;

        // Camera Orientation 1 - default look at
        // splineCamera.lookAt( lookAt );

        // Using arclength for stablization in look ahead.
        var lookAt = tube.path.getPointAt( ( t + 30 / tube.path.getLength() ) % 1 ).multiplyScalar( scale );

        // Camera Orientation 2 - up orientation via normal
        if (!lookAhead)
        lookAt.copy( pos ).add( dir );
        splineCamera.matrix.lookAt(splineCamera.position, lookAt, normal);
        splineCamera.rotation.setFromRotationMatrix( splineCamera.matrix, splineCamera.rotation.order );

        cameraHelper.update();

        parent.rotation.y += ( targetRotation - parent.rotation.y ) * 0.05;

        renderer.render( scene, animation === true ? splineCamera : camera );
    }
};

var trailServices = angular.module('trailServices', ['ngResource']);
trailServices.factory('trailService', ['$resource',
    function($resource){
        // radius, lat, lng
        return $resource('/trails/', {}, {
            query: {method: 'GET', params: {}, isArray: true}
        });
    }]);

var trailApp = angular.module('trailApp', ['trailServices'])
    .directive('trail', function(){
        return function(scope, element, attrs){
            scope.$watch(attrs.trail, function(data){
                renderTrail(element[0], data);
            });
        };
    })
    .directive('map', function(){
        return function(scope, element, attrs){
            scope.$watch('trails', function(trails){
                if(trails.length > 0 && scope.mapAvailable){
                    var mapOptions = {
                      center: new google.maps.LatLng(trails[0].lat, trails[0].long),
                      zoom: 8,
                      mapTypeId: google.maps.MapTypeId.ROADMAP,
                      disableDefaultUI: true
                    };

                    var map = new google.maps.Map(element[0],
                        mapOptions);

                    var currentMarker = null

                    _.each(trails, function(t){
                        var m = new google.maps.Marker({
                            map: map,
                            position: new google.maps.LatLng(t.lat, t.long),
                            title: t.name
                        });

                        google.maps.event.addListener(m, 'click', function(){
                            scope.$apply(function(){
                                scope.currentTrailId = t.id;
                            });
                            if(currentMarker){
                                currentMarker.setAnimation(null);
                            }
                            currentMarker = m;
                            m.setAnimation(google.maps.Animation.BOUNCE);
                        });

                        return m;
                    });
                }
            }, true);
        };
    });

trailApp.controller('TrailsController', function TrailsController($scope, trailService){
    $scope.trails = [];
    $scope.currentTrailId = null;
    $scope.currentLocation = null;
    $scope.searchRadius = null;

    // No Google Maps key, or Google couldn't be reached
    $scope.mapAvailable = !!(window.google && window.google.maps);

    // Google calls this when it rejects the key
    window.gm_authFailure = function(){
        $scope.$apply(function(){
            $scope.mapAvailable = false;
        });
    };

    $scope.selectTrail = function(id){
        $scope.currentTrailId = id;
    };

    // Used when the browser won't share a location, or nothing is nearby
    var mountMansfield = {latitude: 44.548798, longitude: -72.794587};

    function loadTrails(coords){
        $scope.currentLocation = coords;
        $scope.searchRadius = 25.0;
        trailService.query({long: coords.longitude, lat: coords.latitude, radius: $scope.searchRadius}, function(trails){
            if(trails.length === 0 && coords !== mountMansfield){
                loadTrails(mountMansfield);
                return;
            }
            $scope.trails = trails;
            setTimeout(function(){
                $('#map').addClass('loaded');
            }, 1000);
        });
    }

    function locationFailed(){
        $scope.$apply(function(){
            loadTrails(mountMansfield);
        });
    }

    navigator.geolocation.getCurrentPosition(function(result){
        $scope.$apply(function(){
            loadTrails(result.coords);
        });
    }, locationFailed, {timeout: 10000});
});
