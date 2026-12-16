<%@ page import="grails.converters.JSON" %>
<%@ page scriptletCodec="none" %>
<!doctype html>
<html>

<head>
  <g:set var="webjarsEnabled" value="${grailsApplication.config.getProperty('grails.plugin.console.webjars.enabled', Boolean, true)}" />
  <title>Grails Debug Console</title>
  <meta http-equiv="X-UA-Compatible" content="IE=edge"/>
  <g:render template="favicon" />
  <g:if test="${webjarsEnabled}"><g:render template="webjarsCss" /></g:if>
  <%-- Always rendered: the import map is how the console loads CodeMirror 6 at
       all, not a library a host application could already have.
       An app cannot substitute these with asset tags, so they sit outside the
       opt-out, and the codemirror webjars must not be excluded. --%>
  <g:render template="webjarsModules" />
  <g:render template="css" />
  
  <meta name="layout" content="${grailsApplication.config['grails.plugin.console.layout'] ?: 'console-plugin-layout'}"/>
</head>

<body style="visibility: hidden">

<div id="header"></div>
<div id="main-content-wrapper" class="full-height">
  <div id="main-content"></div>
  <div id="health-region" class="full-height d-none"></div>
</div>
<%-- The console's configuration, read by its module script. "<" is escaped so
     no value can close the element early. --%>
<script type="application/json" id="console-config"><%= (json as JSON).toString().replace('<', '\\u003c') %></script>
<g:if test="${webjarsEnabled}"><g:render template="webjarsJs" /></g:if>
<g:render template="js" />

</body>
</html>
